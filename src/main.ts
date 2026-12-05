import './styles.css';
import 'katex/dist/katex.min.css';
import * as THREE from 'three';
import { Engine } from './engine';
import { SceneView, type Textures } from './scene';
import { UI, type ToggleKey, type UIHandlers } from './ui';
import { defaultState, type CameraMode, type Mode, type Quality, type SimState } from './state';
import { defaultLeoAntenna, elementsOverPoint, geoOrbitAtLongitude, orbitForPreset, presetById, type PresetPayload } from './core/presets';
import { reflectorGainDbi } from './core/link';
import {
  buildScenarioSetup,
  observerPresetById,
  orbitForScenario,
  scenarioSpecById,
  type ScenarioBeamTracking,
  type ScenarioId,
  type ScenarioVariantId,
} from './core/scenarios';
import { DEG, R_EARTH } from './core/constants';
import { anglesForGroundPoint } from './core/geometry';
import { elevationAngle, type OrbitElements } from './core/orbit';
import type { RegionId } from './core/regions';
import { regionCenter } from './core/regions';
import type { ArrayConfig } from './core/array';
import type { ShapedRegionId } from './state';
import { runShapedSynthesisJob, type ShapedSynthesisOutput } from './core/synthesis';
import { buildLabSheet, buildPracticeSheet, exportPdf, exportPng, sheetFilename } from './lab-sheet';
import { installExternalLinkHandler } from './save';
import { nextFrameDeadline } from './frame-pacing';
import SynthWorker from './workers/synth.worker?worker&inline';
import type { SynthWorkerResponse } from './workers/synth.worker';
import QuantWorker from './workers/quant.worker?worker&inline';
import type { QuantWorkerResponse } from './workers/quant.worker';
import type { QuantJob, QuantJobOutput } from './core/quant-job';

/** Elevación mínima del centro de la región para no reubicar el satélite al cambiar de modo o región. */
const REGION_MIN_ELEV_LEO_DEG = 20;
const REGION_MIN_ELEV_GEO_DEG = 10;

const fmtLat = (v: number) => `${Math.abs(v).toFixed(2)}°${v >= 0 ? 'N' : 'S'}`;
const fmtLon = (v: number) => `${Math.abs(v).toFixed(2)}°${v >= 0 ? 'E' : 'O'}`;

class App {
  state: SimState;
  engine: Engine;
  ui: UI;
  scene: SceneView | null = null;

  private lastTick = 0;
  private fps = 60;
  private fpsFrames = 0;
  private fpsWindowStart = 0;
  private uiAccum = 0;
  private nextFrame = 0;
  private synthWorker: Worker | null = null;
  private synthWorkerDisabled = false;
  private synthReqId = 0;
  private quantWorker: Worker | null = null;
  private quantWorkerDisabled = false;
  private quantReqId = 0;
  private quantCallbacks = new Map<number, (out: QuantJobOutput | null) => void>();
  renderedFrames = 0;

  constructor() {
    this.state = defaultState();
    this.engine = new Engine(this.state);
    this.engine.setQuantRunner((job, done) => this.runQuantInWorker(job, done));
    this.ui = new UI(this.state, this.handlers);
    (window as unknown as { __beamlab: App }).__beamlab = this;
    void this.boot();
  }

  private handlers: UIHandlers = {
    setMode: (m: Mode) => this.setMode(m),
    setAntenna: (p: Partial<ArrayConfig>) => {
      this.engine.setAntenna(p);
      this.refresh();
      if (p.n && p.n > 20 && this.state.mode === 'shaped') {
        this.ui.toast('La síntesis está limitada a 20×20 elementos.', true);
      }
    },
    setFrequency: (f) => {
      this.engine.setFrequency(f);
      this.refresh();
    },
    setPreset: (id) => this.setPreset(id),
    setGeoLon: (lonDeg: number) => {
      const alt = Math.max(35786, this.state.orbit.a - R_EARTH);
      const inc = Math.min(this.state.orbit.i / DEG, 5);
      const orbit = geoOrbitAtLongitude(lonDeg, this.state.orbit.epoch, alt, inc, this.state.orbit.e);
      this.state.presetId = 'custom';
      this.state.simTime = orbit.epoch;
      this.engine.setOrbit(orbit, 'custom');
      this.refresh();
      this.scene?.setViewToEci(this.engine.derived.sat.r);
    },
    applyPresetRealProfile: () => {
      const p = presetById(this.state.presetId);
      const payload = p.payload ?? presetById('amazonas-5').payload;
      if (!payload) return;
      this.applyPayload(payload);
      this.refresh();
      this.ui.toast(payload.summary);
    },
    setOrbit: (p: Partial<OrbitElements>) => {
      this.state.presetId = 'custom';
      this.engine.setOrbit({ ...this.state.orbit, ...p }, 'custom');
      this.refresh();
      if (this.state.mode === 'shaped') {
        this.ui.toast('Órbita modificada: vuelve a sintetizar el haz conformado.', true);
      }
    },
    setEpoch: (ms) => {
      if (!Number.isFinite(ms)) return;
      if (this.state.mode === 'shaped') {
        this.ui.toast('Tiempo congelado en modo conformada. Vuelve a Puntual/Global para cambiar la época.', true);
        return;
      }
      this.state.simTime = ms;
      this.engine.setOrbit({ ...this.state.orbit, epoch: ms }, this.state.presetId);
      this.refresh();
    },
    now: () => this.now(),
    setToggle: (key: ToggleKey, value: boolean) => {
      (this.state as unknown as Record<string, unknown>)[key] = value;
      this.ui.syncControls(this.state);
    },
    setCamera: (m: CameraMode) => {
      this.state.cameraMode = m;
      this.scene?.setCamera(m);
      if (m === 'earth') this.scene?.setViewToEci(this.engine.derived.sat.r);
      this.ui.syncControls(this.state);
    },
    play: () => {
      if (this.state.mode === 'shaped') {
        this.ui.toast('El haz conformado es un diseño estático: el tiempo está congelado.', true);
        return;
      }
      this.state.playing = !this.state.playing;
      this.ui.syncControls(this.state);
    },
    setSpeed: (s) => {
      if (this.state.mode === 'shaped') return;
      this.state.speed = s;
      this.ui.syncControls(this.state);
    },
    setTime: (ms) => {
      if (this.state.mode === 'shaped') return;
      this.state.simTime = ms;
      this.state.playing = false;
      this.engine.invalidateBeams();
      this.refresh();
    },
    setSpotTarget: (lat, lon) => {
      this.engine.setMode('spot');
      const der = this.engine.derived;
      const isGeo = this.state.orbit.a - R_EARTH > 20000;
      const ang = anglesForGroundPoint(der.sat.rEcef, der.frame, lat * DEG, lon * DEG);
      const elev = elevationAngle(der.sat.rEcef, lat * DEG, lon * DEG);
      if (isGeo ? (elev <= 5 * DEG || ang.w <= 0.02) : ang.w < 0.06) {
        this.snapToRegion(lat, lon, false);
      }
      this.engine.setSpotTarget(lat, lon);
      this.refresh();
      const visible = this.engine.derived.beams.length > 0;
      this.ui.toast(
        visible
          ? `Haz apuntado a ${fmtLat(lat)} ${fmtLon(lon)}`
          : `Objetivo fuera de la huella visible (${fmtLat(lat)} ${fmtLon(lon)})`,
        !visible,
      );
    },
    setSpotFixed: (v) => {
      this.engine.setSpotFixed(v);
      this.refresh();
    },
    setSpotAutoTrack: (v: boolean) => {
      this.engine.setSpotAutoTrack(v);
      if (v) this.state.playing = true;
      this.refresh();
      this.ui.toast(
        v
          ? 'Auto-apuntado en ruta activo: seguirá las ciudades a su paso.'
          : 'Auto-apuntado en ruta desactivado.',
      );
    },
    setStrictService: (v: boolean) => {
      this.engine.setStrictService(v);
      this.ui.syncControls(this.state);
      this.ui.toast(
        v
          ? 'Perfil realista activado: solo modos reales por satélite.'
          : 'Modo laboratorio: todos los modos desbloqueados.',
      );
    },
    setRegion: (id: RegionId) => {
      this.engine.setRegion(id);
      if (this.state.mode === 'cellular') {
        const isGeo = this.state.orbit.a - R_EARTH > 20000;
        if (id === 'visible' && isGeo) {
          this.refresh();
          return;
        }
        const [lat, lon] = id === 'visible' ? [-12.05, -77.04] : regionCenter(id);
        const der = this.engine.derived;
        const elev = elevationAngle(der.sat.rEcef, lat * DEG, lon * DEG);
        // Solo se reubica el satélite si la región no se ve bien desde su posición actual;
        // así se pueden comparar modos y regiones en el mismo instante.
        if (elev > (isGeo ? REGION_MIN_ELEV_GEO_DEG : REGION_MIN_ELEV_LEO_DEG) * DEG) {
          this.refresh();
        } else {
          this.snapToRegion(lat, lon, true);
        }
      } else {
        this.refresh();
      }
    },
    setReuse: (n) => {
      this.engine.setReuse(n);
      this.refresh();
    },
    setCellularCi: (enabled) => {
      this.engine.setCellularCi(enabled);
      this.refresh();
    },
    regenerate: () => {
      this.engine.setRegion(this.state.region);
      this.engine.invalidateBeams();
      this.refresh();
      this.ui.toast('Rejilla de celdas regenerada.');
    },
    setShapedCenter: (lat, lon) => {
      this.engine.setMode('shaped');
      const der = this.engine.derived;
      const isGeo = this.state.orbit.a - R_EARTH > 20000;
      const ang = anglesForGroundPoint(der.sat.rEcef, der.frame, lat * DEG, lon * DEG);
      const elev = elevationAngle(der.sat.rEcef, lat * DEG, lon * DEG);
      if (isGeo ? (elev <= 5 * DEG || ang.w <= 0.02) : (elev <= 0 || ang.w < 0.06)) {
        this.snapToRegion(lat, lon, false);
      }
      this.engine.setShapedRegion('circle');
      this.engine.setShapedCenter(lat, lon);
      this.refresh();
      this.ui.toast(`Zona conformada centrada en ${fmtLat(lat)} ${fmtLon(lon)}`);
    },
    setShapedRegion: (region: ShapedRegionId) => {
      this.engine.setShapedRegion(region);
      if (region !== 'circle') {
        const [lat, lon] = regionCenter(region);
        const der = this.engine.derived;
        const elev = elevationAngle(der.sat.rEcef, lat * DEG, lon * DEG);
        const ang = anglesForGroundPoint(der.sat.rEcef, der.frame, lat * DEG, lon * DEG);
        if (elev <= 5 * DEG || ang.w <= 0.02) {
          this.snapToRegion(lat, lon, false);
        }
      }
      this.refresh();
    },
    setShapedRadius: (km) => {
      this.engine.setShapedRadius(km);
      this.refresh();
    },
    synthesize: () => this.synthesize(),
    setPtx: (w) => {
      this.state.ptxW = w;
      this.engine.update();
      this.ui.syncControls(this.state);
      this.ui.update(this.state, this.engine.derived);
    },
    setUplinkPower: (w) => {
      this.state.uplinkPowerW = w;
      this.engine.update();
      this.ui.syncControls(this.state);
      this.ui.update(this.state, this.engine.derived);
    },
    setLinkDirection: (dir) => {
      this.state.linkDirection = dir;
      this.engine.update();
      this.ui.syncControls(this.state);
      this.ui.update(this.state, this.engine.derived);
    },
    setBandwidth: (mhz) => {
      this.state.bandwidthMHz = mhz;
      this.engine.update();
      this.ui.syncControls(this.state);
      this.ui.update(this.state, this.engine.derived);
    },
    setTerminal: (id) => {
      const fGHz = this.state.antenna.freqGHz;
      const presets = {
        vsat60: { gain: 34, nf: 1.5 },
        vsat45: { gain: 32, nf: 1.6 },
        dish3m: { gain: Number(reflectorGainDbi(3.0, 0.55, fGHz).toFixed(2)), nf: 1.5 },
        phone: { gain: -3, nf: 7 },
        isotropic: { gain: 0, nf: 2 },
      };
      this.state.terminalId = id;
      this.state.rxGainDbi = presets[id].gain;
      this.state.noiseFigureDb = presets[id].nf;
      this.engine.update();
      this.ui.syncControls(this.state);
      this.ui.update(this.state, this.engine.derived);
    },
    setRainMargin: (db) => {
      this.state.rainMarginDb = db;
      this.engine.update();
      this.ui.syncControls(this.state);
      this.ui.update(this.state, this.engine.derived);
    },
    setUsers: (n) => {
      this.state.usersPerBeam = Math.max(1, Math.min(50, Math.round(n)));
      this.engine.update();
      this.ui.syncControls(this.state);
      this.ui.update(this.state, this.engine.derived);
    },
    setCellTarget: (lat, lon) => {
      this.engine.setCellTarget(lat, lon);
      this.refresh();
      this.ui.toast(`Celda seleccionada a ${fmtLat(lat)} ${fmtLon(lon)}`);
    },
    setQuant: (patch) => {
      this.engine.setQuant(patch);
      this.engine.update();
      this.ui.syncControls(this.state);
      this.ui.update(this.state, this.engine.derived);
    },
    exportScene: () => this.scene?.capture() ?? Promise.resolve({ saved: false, error: 'La escena todavía no está lista.' }),
    exportLabSheet: (format, session, sample) => {
      if (!this.scene) return Promise.resolve({ saved: false, error: 'La escena todavía no está lista.' });
      const sheet = buildLabSheet(this.state, this.engine.derived, session, this.scene.captureCanvas(), sample);
      const name = sheetFilename(sample?.id ?? 'ficha', format);
      return format === 'pdf' ? exportPdf(sheet, name) : exportPng(sheet, name);
    },
    exportPracticeSheet: (kind, session) => {
      if (!this.scene) return Promise.resolve({ saved: false, error: 'La escena todavía no está lista.' });
      const sheet = buildPracticeSheet(kind, session, this.scene.captureCanvas());
      return exportPng(sheet, sheetFilename(`practica-${kind}`, 'png'));
    },
    loadCourseOrbit: (el, label) => {
      if (this.state.scenarioId) this.engine.setScenarioState({ scenarioId: null });
      this.state.presetId = 'custom';
      this.engine.setOrbit(el, 'custom');
      this.engine.setMode('global');
      this.refresh();
      const apo = el.a * (1 + el.e);
      const sat = this.engine.derived.sat;
      if (apo > 50000) this.scene?.fitOrbit(sat.r, sat.v, apo);
      else this.scene?.setViewToEci(sat.r);
      this.ui.toast(`${label} cargado en el simulador (órbita del laboratorio).`);
    },
    showGeoLink: (satLonDeg, latDeg, lonDeg, label) => {
      if (this.state.scenarioId) this.engine.setScenarioState({ scenarioId: null });
      this.state.presetId = 'custom';
      this.engine.setOrbit(geoOrbitAtLongitude(satLonDeg, this.state.simTime), 'custom');
      this.engine.setMode('spot');
      this.engine.setSpotTarget(latDeg, lonDeg);
      this.refresh();
      this.ui.toast(`${label}: haz puntual hacia la estación terrena.`);
    },
    setFpsCap: (cap) => this.setFpsCap(cap),
    setQuality: (q) => this.setQuality(q),
    setScenario: (id, variant) => this.applyScenario(id, variant),
    setScenarioVariant: (variant) => {
      if (!this.state.scenarioId) return;
      this.applyScenario(this.state.scenarioId, variant);
    },
    setScenarioObserver: (observerId) => {
      const obs = observerPresetById(observerId);
      this.engine.setScenarioState({ scenarioObserver: obs });
      if (this.state.scenarioId) {
        this.applyScenario(this.state.scenarioId, this.state.scenarioVariant);
      } else {
        this.refresh();
      }
    },
    setScenarioBeamTracking: (tracking: ScenarioBeamTracking) => {
      this.engine.setScenarioState({ scenarioBeamTracking: tracking });
      if (this.state.scenarioId === 'report-starlink11200') {
        this.engine.setRegion(tracking === 'fixed-cell' ? 'peru' : 'visible');
        this.refresh();
      } else {
        this.refresh();
      }
    },
    setScenarioSib19: (enabled: boolean) => {
      this.engine.setScenarioState({ scenarioSib19: enabled });
      this.refresh();
    },
    jumpScenarioTime: (offsetSec: number) => {
      if (!this.state.scenarioId) return;
      const obs = this.state.scenarioObserver;
      const orbit = orbitForScenario(this.state.scenarioId, obs);
      this.state.playing = false;
      this.state.simTime = orbit.epoch + offsetSec * 1000;
      this.engine.setOrbit(orbit, this.state.presetId);
      this.engine.invalidateBeams();
      this.refresh();
      this.scene?.setViewToEci(this.engine.derived.sat.r);
    },
    exitScenario: () => {
      this.engine.setScenarioState({ scenarioId: null });
      this.state.ptxW = 20;
      this.state.uplinkPowerW = 4;
      this.state.bandwidthMHz = 100;
      this.state.terminalId = 'vsat60';
      this.state.rxGainDbi = 34;
      this.state.noiseFigureDb = 1.5;
      this.engine.setAntenna(defaultLeoAntenna());
      this.engine.setFrequency(12);
      this.engine.setReuse(3);
      this.engine.setRegion('peru');
      this.engine.setSpotTarget(-12.05, -77.04);
      this.engine.setSpotAutoTrack(false);
      this.engine.setMode('spot');
      this.setPreset('starlink');
      this.ui.toast('Modo libre del simulador restaurado.');
    },
  };

  private setFpsCap(cap: number) {
    this.state.fpsCap = cap;
    this.nextFrame = 0;
    this.persistPerf();
    this.ui.syncControls(this.state);
  }

  private setQuality(quality: Quality) {
    this.state.quality = quality;
    this.scene?.setQuality(quality);
    this.persistPerf();
    this.ui.syncControls(this.state);
    const label = quality === 'high' ? 'alta' : quality === 'medium' ? 'media' : 'baja';
    this.ui.toast(`Calidad ${label} · ${quality === 'high' ? 'bloom activo' : 'sin bloom'}`);
  }

  private persistPerf() {
    try {
      localStorage.setItem('beamlab:fpsCap', String(this.state.fpsCap));
      localStorage.setItem('beamlab:quality', this.state.quality);
    } catch {
      // almacenamiento no disponible (modo privado, etc.)
    }
  }

  private setMode(mode: Mode) {
    const preset = presetById(this.state.presetId);
    if (this.state.strictService && preset.allowedModes && !preset.allowedModes.includes(mode)) {
      this.ui.toast(`${preset.name} no brinda este servicio en la realidad. Desactiva «Solo servicios reales» para modo libre.`, true);
      this.ui.syncControls(this.state);
      return;
    }
    const prev = this.state.mode;
    this.engine.setMode(mode);
    if (prev !== mode && (mode === 'cellular' || mode === 'shaped')) {
      if (mode === 'cellular') {
        if (this.state.region !== 'visible') {
          const [lat, lon] = regionCenter(this.state.region);
          const der = this.engine.derived;
          const isGeo = this.state.orbit.a - R_EARTH > 20000;
          const elev = elevationAngle(der.sat.rEcef, lat * DEG, lon * DEG);
          if (elev <= (isGeo ? REGION_MIN_ELEV_GEO_DEG : REGION_MIN_ELEV_LEO_DEG) * DEG) {
            this.snapToRegion(lat, lon, true);
          }
        }
      } else {
        const [cLat, cLon] = this.state.shapedRegion !== 'circle'
          ? regionCenter(this.state.shapedRegion)
          : [this.state.shapedCenter.lat, this.state.shapedCenter.lon];
        const der = this.engine.derived;
        const ang = anglesForGroundPoint(der.sat.rEcef, der.frame, cLat * DEG, cLon * DEG);
        const elev = elevationAngle(der.sat.rEcef, cLat * DEG, cLon * DEG);
        const scanDeg = Math.acos(Math.max(-1, Math.min(1, ang.w))) / DEG;
        if (elev <= 0 || ang.w <= 0.02 || scanDeg > 58) {
          this.snapToRegion(cLat, cLon, false);
        }
      }
    }
    this.refresh();
    if (mode === 'shaped') {
      this.state.playing = false;
      this.ui.syncControls(this.state);
      this.ui.toast('Satélite listo sobre la zona. Elige ciudad o región y pulsa «Sintetizar cobertura».');
    }
  }

  /** Reposiciona la órbita para pasar sobre (lat,lon) o mover la ranura GEO. */
  private snapToRegion(lat: number, lon: number, announce = true) {
    const alt = this.state.orbit.a - R_EARTH;
    const inc = this.state.orbit.i / DEG;
    const isGeo = alt > 20000;
    const orbit = isGeo
      ? geoOrbitAtLongitude(lon, this.state.orbit.epoch, alt, Math.min(inc, 3.5), this.state.orbit.e)
      : elementsOverPoint(alt, inc, lat, lon, this.state.orbit.epoch, 2.5, this.state.orbit.e);
    this.state.simTime = orbit.epoch;
    this.state.playing = false;
    this.engine.setOrbit(orbit, isGeo ? 'custom' : this.state.presetId);
    this.engine.invalidateBeams();
    this.refresh();
    this.scene?.setViewToEci(this.engine.derived.sat.r);
    if (announce) {
      this.ui.toast(
        isGeo
          ? `Satélite GEO desplazado a ${fmtLon(lon)} para ver la zona.`
          : `Satélite reposicionado sobre ${fmtLat(lat)} ${fmtLon(lon)} · pausa para diseñar.`,
      );
    }
  }

  private applyPayload(payload: PresetPayload) {
    this.state.ptxW = payload.ptxW;
    if (payload.bandwidthMHz !== undefined) this.state.bandwidthMHz = payload.bandwidthMHz;
    else this.state.bandwidthMHz = 100;
    this.engine.setReuse(payload.reuse);
    this.engine.setRegion(payload.region);
    this.engine.setAntenna({
      n: payload.n,
      dx: payload.dx,
      dy: payload.dx,
      q: payload.q,
      taper: payload.taper,
    });
    this.engine.setFrequency(payload.freqGHz);
    this.engine.setShapedRadius(payload.shapedRadiusKm);
    this.engine.setShapedRegion(payload.shapedRegion ?? 'circle');
    this.engine.setSpotAutoTrack(payload.spotAutoTrack ?? false);
    if (payload.playing !== undefined && payload.mode !== 'shaped') {
      this.state.playing = payload.playing;
    }
    this.engine.setMode(payload.mode);
  }

  private applyScenario(id: ScenarioId, variant?: ScenarioVariantId) {
    const spec = scenarioSpecById(id);
    const chosenVariant = variant && spec.variants.some((v) => v.id === variant)
      ? variant
      : spec.defaultVariant;
    const obs = this.state.scenarioObserver;
    const cfg = buildScenarioSetup(id, chosenVariant, obs, this.state.scenarioBeamTracking);

    this.engine.setScenarioState({ scenarioId: id, scenarioVariant: chosenVariant });
    this.state.presetId = cfg.presetId;
    this.state.simTime = cfg.simTime;
    this.state.playing = cfg.playing;
    this.state.ptxW = cfg.ptxW;
    this.state.uplinkPowerW = cfg.uplinkPowerW;
    this.state.terminalId = cfg.terminalId;
    this.state.rxGainDbi = cfg.rxGainDbi;
    this.state.noiseFigureDb = cfg.noiseFigureDb;
    this.state.bandwidthMHz = cfg.bandwidthMHz;
    this.engine.setOrbit(cfg.orbit, cfg.presetId);
    this.engine.setReuse(cfg.reuse);
    this.engine.setRegion(cfg.region);
    this.engine.setAntenna({ n: cfg.n, dx: cfg.dx, dy: cfg.dx, q: cfg.q, taper: 'kaiser30' });
    this.engine.setFrequency(cfg.freqGHz);
    this.engine.setSpotTarget(cfg.spotTarget.lat, cfg.spotTarget.lon);
    this.engine.setSpotFixed(cfg.spotFixed);
    this.engine.setSpotAutoTrack(cfg.spotAutoTrack);
    this.engine.setMode(cfg.mode);
    this.refresh();
    this.scene?.setViewToEci(this.engine.derived.sat.r);
    this.ui.toast(`Escenario ${spec.code}: ${spec.title}`);
  }

  private setPreset(id: string) {
    if (this.state.scenarioId !== null) {
      this.engine.setScenarioState({ scenarioId: null });
    }
    const p = presetById(id);
    const prevPreset = presetById(this.state.presetId);
    const wasCustomProfile = Boolean(prevPreset.payload) || this.state.orbit.a - R_EARTH > 20000;
    this.state.presetId = id;
    if (p.id !== 'custom') {
      const epoch = this.state.orbit.epoch;
      const orbit = orbitForPreset(p, epoch);
      this.state.simTime = epoch;
      this.engine.setOrbit(orbit, id);
      if (p.payload) {
        this.applyPayload(p.payload);
      } else if (wasCustomProfile && p.altKm < 20000) {
        this.state.ptxW = 20;
        this.state.bandwidthMHz = 100;
        this.engine.setAntenna(defaultLeoAntenna());
        this.engine.setFrequency(12);
        this.engine.setReuse(3);
        this.engine.setSpotAutoTrack(false);
        if (['latam', 'americas', 'atlantic'].includes(this.state.region)) {
          this.engine.setRegion('peru');
        }
        if (this.state.shapedRadiusKm > 400) {
          this.engine.setShapedRadius(100);
        }
        if (['latam', 'americas', 'atlantic'].includes(this.state.shapedRegion)) {
          this.engine.setShapedRegion('circle');
        }
      }
    }
    this.refresh();
    this.scene?.setViewToEci(this.engine.derived.sat.r);
    if (p.payload) this.ui.toast(p.payload.summary);
    if (p.payload?.autoSynthesize) {
      this.synthesize();
    }
  }

  private now() {
    if (this.state.mode === 'shaped') {
      this.ui.toast('Tiempo congelado en modo conformada. Vuelve a Puntual/Global para usar «Ahora».', true);
      return;
    }
    const ms = Date.now();
    const p = presetById(this.state.presetId);
    const orbit = p.id !== 'custom'
      ? orbitForPreset(p, ms)
      : { ...this.state.orbit, epoch: ms };
    this.state.simTime = ms;
    this.engine.setOrbit(orbit, this.state.presetId);
    this.refresh();
    this.scene?.setViewToEci(this.engine.derived.sat.r);
    this.ui.toast(
      p.geoLonDeg !== undefined
        ? `Tiempo actual · ${p.name} sobre ${fmtLon(p.geoLonDeg)}.`
        : 'Tiempo actual · el satélite vuelve a pasar sobre Lima.',
    );
  }

  /**
   * Envía el cálculo del haz cuantizado a un Web Worker para que no frene el dibujo.
   * Devuelve false si no hay worker disponible; el motor lo calcula entonces en el hilo principal.
   */
  private runQuantInWorker(job: QuantJob, done: (out: QuantJobOutput | null) => void): boolean {
    if (this.quantWorkerDisabled || typeof Worker === 'undefined') return false;
    if (!this.quantWorker) {
      try {
        const w: Worker = new QuantWorker();
        w.onmessage = (ev: MessageEvent<QuantWorkerResponse>) => {
          const cb = this.quantCallbacks.get(ev.data.id);
          if (!cb) return;
          this.quantCallbacks.delete(ev.data.id);
          cb(ev.data.ok ? ev.data.output : null);
        };
        w.onerror = () => {
          // file:// o webviews sin workers de blob: se vuelve al cálculo síncrono.
          this.quantWorkerDisabled = true;
          this.quantWorker?.terminate();
          this.quantWorker = null;
          for (const cb of this.quantCallbacks.values()) cb(null);
          this.quantCallbacks.clear();
        };
        this.quantWorker = w;
      } catch {
        this.quantWorkerDisabled = true;
        return false;
      }
    }
    const id = ++this.quantReqId;
    this.quantCallbacks.set(id, done);
    try {
      this.quantWorker.postMessage({ id, job });
      return true;
    } catch {
      this.quantCallbacks.delete(id);
      this.quantWorkerDisabled = true;
      return false;
    }
  }

  private getSynthWorker(): Worker | null {
    if (this.synthWorkerDisabled || typeof Worker === 'undefined') return null;
    if (!this.synthWorker) {
      try {
        this.synthWorker = new SynthWorker();
      } catch {
        this.synthWorkerDisabled = true;
        return null;
      }
    }
    return this.synthWorker;
  }

  private synthesize() {
    this.state.playing = false;
    const [cLat, cLon] = this.state.shapedRegion !== 'circle'
      ? regionCenter(this.state.shapedRegion)
      : [this.state.shapedCenter.lat, this.state.shapedCenter.lon];
    const der = this.engine.derived;
    const ang = anglesForGroundPoint(der.sat.rEcef, der.frame, cLat * DEG, cLon * DEG);
    const elev = elevationAngle(der.sat.rEcef, cLat * DEG, cLon * DEG);
    const scanDeg = Math.acos(Math.max(-1, Math.min(1, ang.w))) / DEG;
    if (elev <= 0 || ang.w <= 0.02 || scanDeg > 60) {
      this.snapToRegion(cLat, cLon, false);
    }
    if (this.state.mode !== 'shaped') {
      this.engine.setMode('shaped');
      this.refresh();
    }

    let prep: ReturnType<Engine['prepareShapedSynthesis']>;
    try {
      prep = this.engine.prepareShapedSynthesis();
    } catch (e) {
      this.ui.toast((e as Error).message, true);
      this.ui.setSynthesisBusy(false, 'No se pudo sintetizar. Prueba con otro radio o centro.');
      return;
    }

    const reqId = ++this.synthReqId;
    const t0 = performance.now();
    this.ui.setSynthesisBusy(true, 'Resolviendo (AᴴA+λI)w = Aᴴd …');

    const finish = (output: ShapedSynthesisOutput) => {
      if (reqId !== this.synthReqId) return;
      try {
        const info = this.engine.applyShapedSynthesis(prep, output);
        this.engine.update();
        this.ui.syncControls(this.state);
        this.ui.update(this.state, this.engine.derived);
        const ms = performance.now() - t0;
        this.ui.toast(
          `Cobertura ${(info.coverage * 100).toFixed(0)} % · derrame ${info.spillDb.toFixed(1)} dB · ${ms.toFixed(0)} ms`,
        );
      } catch (e) {
        this.ui.toast((e as Error).message, true);
        this.ui.setSynthesisBusy(false, 'No se pudo sintetizar. Prueba con otro radio o centro.');
      } finally {
        this.ui.setSynthesisBusy(false);
      }
    };

    const fail = (msg: string) => {
      if (reqId !== this.synthReqId) return;
      this.ui.toast(msg, true);
      this.ui.setSynthesisBusy(false, 'No se pudo sintetizar. Prueba con otro radio o centro.');
    };

    const runSyncFallback = () => {
      window.setTimeout(() => {
        try {
          finish(runShapedSynthesisJob(prep.job));
        } catch (e) {
          fail((e as Error).message);
        }
      }, 16);
    };

    const worker = this.getSynthWorker();
    if (worker) {
      worker.onmessage = (ev: MessageEvent<SynthWorkerResponse>) => {
        if (ev.data.id !== reqId) return;
        if (ev.data.ok) finish(ev.data.output);
        else fail(ev.data.error);
      };
      worker.onerror = () => {
        // En entornos sin Blob/Data Worker (p. ej. file:// o webviews restrictivos), degradar a cálculo síncrono.
        this.synthWorker?.terminate();
        this.synthWorker = null;
        this.synthWorkerDisabled = true;
        runSyncFallback();
      };
      try {
        worker.postMessage({ id: reqId, job: prep.job });
        return;
      } catch {
        this.synthWorker?.terminate();
        this.synthWorker = null;
        this.synthWorkerDisabled = true;
      }
    }

    runSyncFallback();
  }

  private refresh() {
    this.engine.update();
    this.ui.syncControls(this.state);
    this.ui.update(this.state, this.engine.derived);
  }

  private pick(lat: number, lon: number) {
    if (this.state.mode === 'shaped') {
      this.handlers.setShapedCenter(lat, lon);
    } else if (this.state.mode === 'cellular') {
      this.handlers.setCellTarget(lat, lon);
    } else {
      this.handlers.setSpotTarget(lat, lon);
    }
  }

  private hover(lat: number | null, lon: number | null, x: number, y: number) {
    const tip = document.getElementById('tooltip') as HTMLDivElement;
    if (lat == null || lon == null) {
      tip.hidden = true;
      return;
    }
    tip.hidden = false;
    tip.textContent = `${fmtLat(lat)} ${fmtLon(lon)}`;
    tip.style.left = `${x}px`;
    tip.style.top = `${y}px`;
  }

  private async boot() {
    const bar = document.getElementById('boot-bar') as HTMLElement;
    const text = document.getElementById('boot-text') as HTMLElement;
    const setProgress = (p: number, msg: string) => {
      bar.style.width = `${p}%`;
      text.textContent = msg;
    };
    setProgress(12, 'Cargando texturas de la Tierra…');

    let textures: Textures;
    try {
      textures = await this.loadTextures(setProgress);
    } catch {
      setProgress(55, 'Texturas no disponibles · generando mapa de respaldo…');
      textures = this.fallbackTextures();
    }

    setProgress(82, 'Construyendo escena orbital…');
    const canvas = document.getElementById('scene') as HTMLCanvasElement;
    this.scene = new SceneView(canvas, textures, (lat, lon) => this.pick(lat, lon), (lat, lon, x, y) => this.hover(lat, lon, x, y));
    this.scene.setCamera('earth');
    this.scene.setViewToEci(this.engine.derived.sat.r);
    this.scene.setQuality(this.state.quality);
    setProgress(100, 'Listo · iniciando simulación');

    this.engine.update();
    this.ui.syncControls(this.state);
    this.ui.update(this.state, this.engine.derived);

    requestAnimationFrame(() => {
      const boot = document.getElementById('boot');
      boot?.classList.add('done');
      window.setTimeout(() => boot?.remove(), 900);
    });

    document.addEventListener('visibilitychange', () => {
      this.nextFrame = 0;
      this.lastTick = performance.now();
      this.fpsWindowStart = performance.now();
      this.fpsFrames = 0;
    });
    this.lastTick = performance.now();
    this.fpsWindowStart = performance.now();
    requestAnimationFrame(this.loop);
  }

  private async loadTextures(setProgress: (p: number, m: string) => void): Promise<Textures> {
    const loader = new THREE.TextureLoader();
    const base = import.meta.env.BASE_URL;
    const load = (file: string): Promise<THREE.Texture> =>
      new Promise((resolve, reject) => {
        loader.load(
          file.startsWith('data:') ? file : `${base}assets/${file}`,
          (t) => resolve(t),
          undefined,
          () => reject(new Error(`No se pudo cargar ${file}`)),
        );
      });
    const day = await load('earth_day.jpg');
    setProgress(40, 'Textura diurna lista…');
    const [spec, clouds] = await Promise.all([load('earth_specular.jpg'), load('earth_clouds.png')]);
    setProgress(72, 'Atmósfera y nubes listas…');
    day.colorSpace = THREE.SRGBColorSpace;
    spec.colorSpace = THREE.NoColorSpace;
    clouds.colorSpace = THREE.SRGBColorSpace;
    day.anisotropy = 8;
    clouds.anisotropy = 4;
    return { day, spec, clouds };
  }

  private fallbackTextures(): Textures {
    const make = (draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, w = 1024, h = 512) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d')!;
      draw(ctx, w, h);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    const day = make((ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#071a30');
      g.addColorStop(0.5, '#0a3050');
      g.addColorStop(1, '#071a30');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(90,180,220,0.18)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= 24; i++) {
        ctx.beginPath();
        ctx.moveTo((i * w) / 24, 0);
        ctx.lineTo((i * w) / 24, h);
        ctx.stroke();
      }
      for (let j = 0; j <= 12; j++) {
        ctx.beginPath();
        ctx.moveTo(0, (j * h) / 12);
        ctx.lineTo(w, (j * h) / 12);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(200,240,255,0.55)';
      ctx.font = '20px monospace';
      ctx.fillText('BEAMLAB · MAPA DE RESPALDO', 30, 40);
    });
    const spec = make((ctx, w, h) => {
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, w, h);
    }, 8, 8);
    const clouds = make((ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
    }, 8, 8);
    return { day, spec, clouds };
  }

  private loop = (t: number) => {
    const cap = this.state.fpsCap;
    if (cap > 0) {
      const next = nextFrameDeadline(t, this.nextFrame, 1000 / cap);
      if (next === null) {
        requestAnimationFrame(this.loop);
        return;
      }
      this.nextFrame = next;
    }

    const dt = Math.min(0.06, Math.max(0, (t - this.lastTick) / 1000));
    this.lastTick = t;

    if (this.state.playing && dt > 0) {
      this.state.simTime += dt * 1000 * this.state.speed;
    }
    this.engine.update(t);
    this.scene?.update(this.state, this.engine.derived, dt);
    this.renderedFrames++;

    // FPS reales en ventana de 500 ms (no depende del dt limitado).
    this.fpsFrames++;
    if (t - this.fpsWindowStart >= 500) {
      this.fps = (this.fpsFrames * 1000) / Math.max(1, t - this.fpsWindowStart);
      this.fpsFrames = 0;
      this.fpsWindowStart = t;
    }

    this.uiAccum += dt;
    if (this.uiAccum >= 0.12) {
      this.uiAccum = 0;
      this.ui.update(this.state, this.engine.derived);
      this.ui.setFps(this.fps);
    }
    requestAnimationFrame(this.loop);
  };
}

installExternalLinkHandler();
new App();
