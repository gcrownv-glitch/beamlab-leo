/**
 * Prácticas del curso Comunicaciones Móviles y Satelitales (UCSP).
 *
 * Reproducen las tablas de los Laboratorios 1, 2 y 3 del docente con el mismo
 * modelo del simulador: el propagador kepleriano, la geometría de Tierra
 * esférica y el presupuesto de enlace. Los datos de entrada (apogeo, perigeo,
 * inclinación, estaciones y PIRE) son los que el estudiante obtiene en
 * stuff in space y satbeams, de modo que el simulador sirve para contrastarlos.
 */
import { C_LIGHT, DEG, MU_EARTH, R_EARTH } from './constants';
import { fsplDb, GROUND_ANTENNA_TEMP_K } from './link';
import { elementsOverPoint } from './presets';
import { geodeticToEcef, observerLookAngles, propagate, type OrbitElements } from './orbit';

export type PracticeKind = 'lab1' | 'lab2' | 'lab3';

/** Satélite de los Laboratorios 1 y 2, con los datos leídos en stuff in space. */
export interface CourseSatellite {
  id: string;
  name: string;
  lab: 1 | 2;
  /** Altura del apogeo sobre la superficie [km]. */
  apogeeKm: number;
  /** Altura del perigeo sobre la superficie [km]. */
  perigeeKm: number;
  incDeg: number;
  note: string;
}

export const COURSE_SATELLITES: CourseSatellite[] = [
  { id: 'icesat-2', name: 'ICESAT-2', lab: 1, apogeeKm: 486, perigeeKm: 484, incDeg: 91.99, note: 'Órbita baja (Lab. 1)' },
  { id: 'beidou-3m11', name: 'BEIDOU 3M11', lab: 1, apogeeKm: 21562, perigeeKm: 21509, incDeg: 54.18, note: 'Órbita media (Lab. 1)' },
  { id: 'amazonas-2', name: 'AMAZONAS 2', lab: 1, apogeeKm: 35808, perigeeKm: 35781, incDeg: 2.18, note: 'Órbita geoestacionaria (Lab. 1)' },
  { id: 'vela-6', name: 'OPS 6564 (VELA 6)', lab: 1, apogeeKm: 169057, perigeeKm: 54484, incDeg: 41.78, note: 'Órbita alta elíptica (Lab. 1)' },
  { id: 'integral', name: 'INTEGRAL', lab: 2, apogeeKm: 145939, perigeeKm: 3560, incDeg: 88.5, note: 'Órbita alta elíptica (Lab. 2)' },
];

export const courseSatelliteById = (id: string): CourseSatellite =>
  COURSE_SATELLITES.find((s) => s.id === id) ?? COURSE_SATELLITES[0];

/** Satélites GEO del Laboratorio 3. */
export interface GeoSatellite {
  id: string;
  name: string;
  /** Longitud de la posición orbital [°], negativa al oeste. */
  lonDeg: number;
}

export const GEO_SATELLITES: GeoSatellite[] = [
  { id: 'amazonas-5', name: 'Amazonas 5 (61° O)', lonDeg: -61 },
  { id: 'galaxy-3c', name: 'Galaxy 3C (95° O)', lonDeg: -95 },
];

/** Estaciones terrenas del Laboratorio 3. */
export interface GroundStation {
  id: string;
  name: string;
  latDeg: number;
  lonDeg: number;
}

export const GROUND_STATIONS: GroundStation[] = [
  { id: 'ucsp', name: 'UCSP (Arequipa)', latDeg: -16.4, lonDeg: -71.54 },
  { id: 'gobernador-gregores', name: 'Gobernador Gregores (Argentina)', latDeg: -48.75, lonDeg: -70.25 },
  { id: 'quilca', name: 'Quilca (Arequipa)', latDeg: -16.7, lonDeg: -72.4 },
];

/** Radio de la órbita geoestacionaria [km]. */
export const GEO_RADIUS_KM = 42164.17;

/** Elementos de una órbita a partir de las alturas de apogeo y perigeo. */
export function orbitShape(apogeeKm: number, perigeeKm: number): { a: number; e: number } {
  const ra = R_EARTH + Math.max(apogeeKm, perigeeKm);
  const rp = R_EARTH + Math.min(apogeeKm, perigeeKm);
  return { a: (ra + rp) / 2, e: (ra - rp) / (ra + rp) };
}

/** Velocidad por la ecuación de vis-viva [km/s]; r y a en km. */
export function visVivaKmS(rKm: number, aKm: number): number {
  return Math.sqrt(MU_EARTH * (2 / rKm - 1 / aKm));
}

/** Periodo kepleriano [min]. */
export function periodMin(aKm: number): number {
  return (2 * Math.PI * Math.sqrt((aKm * aKm * aKm) / MU_EARTH)) / 60;
}

/**
 * Tipo de órbita con el criterio de los laboratorios: altura (LEO, MEO, GEO,
 * HEO), forma (casi circular o elíptica) e inclinación (ecuatorial, inclinada o polar).
 */
export function classifyOrbit(apogeeKm: number, perigeeKm: number, incDeg: number): string {
  const { a, e } = orbitShape(apogeeKm, perigeeKm);
  const meanAlt = a - R_EARTH;
  let kind: string;
  if (e >= 0.1 || apogeeKm > 40000) kind = 'HEO';
  else if (Math.abs(meanAlt - 35786) < 400 && incDeg < 5) kind = 'GEO';
  else if (apogeeKm <= 2000) kind = 'LEO';
  else kind = 'MEO';
  const shape = e < 0.01 ? 'casi circular' : 'elíptica';
  let plane: string;
  if (incDeg >= 80 && incDeg <= 100) plane = 'polar';
  else if (incDeg < 5) plane = 'ecuatorial';
  else plane = 'inclinada';
  if (kind === 'GEO') return `GEO, ${shape}`;
  return `${kind}, ${shape}, ${plane}`;
}

/** Elementos keplerianos para cargar un satélite del curso en el simulador. */
export function courseOrbitElements(sat: CourseSatellite, epoch: number, overLatDeg = -16.4, overLonDeg = -71.54): OrbitElements {
  const { a, e } = orbitShape(sat.apogeeKm, sat.perigeeKm);
  const lat = Math.max(-sat.incDeg, Math.min(sat.incDeg, overLatDeg));
  return elementsOverPoint(a - R_EARTH, sat.incDeg, lat, overLonDeg, epoch, 0, e);
}

/** Fila de la tabla del Laboratorio 1. */
export interface Lab1Row {
  kind: 'lab1';
  satId: string;
  satName: string;
  apogeeKm: number;
  perigeeKm: number;
  incDeg: number;
  /** Velocidad del satélite en el instante registrado [km/h]. */
  speedKmH: number;
  speedPerigeeKmH: number;
  speedApogeeKmH: number;
  periodMin: number;
  orbitType: string;
  simTimeIso: string;
}

/** Construye la fila del Laboratorio 1 desde la órbita que está corriendo en el simulador. */
export function lab1RowFromOrbit(sat: CourseSatellite, el: OrbitElements, simTimeMs: number): Lab1Row {
  const st = propagate(el, simTimeMs, true);
  const ra = el.a * (1 + el.e);
  const rp = el.a * (1 - el.e);
  const apogeeKm = ra - R_EARTH;
  const perigeeKm = rp - R_EARTH;
  const incDeg = el.i / DEG;
  return {
    kind: 'lab1',
    satId: sat.id,
    satName: sat.name,
    apogeeKm,
    perigeeKm,
    incDeg,
    speedKmH: st.speed * 3600,
    speedPerigeeKmH: visVivaKmS(rp, el.a) * 3600,
    speedApogeeKmH: visVivaKmS(ra, el.a) * 3600,
    periodMin: periodMin(el.a),
    orbitType: classifyOrbit(apogeeKm, perigeeKm, incDeg),
    simTimeIso: new Date(simTimeMs).toISOString(),
  };
}

/** Fila de la tabla del Laboratorio 2: velocidad en un punto de la órbita. */
export interface Lab2Row {
  kind: 'lab2';
  satId: string;
  point: string;
  /** Distancia al centro de la Tierra [km]. */
  distanceKm: number;
  /** Velocidad por vis-viva [km/h]. */
  visVivaKmH: number;
  /** Velocidad que entrega el propagador del simulador en ese punto [km/h]. */
  simulatedKmH: number;
  /** Tiempo desde el perigeo [h]. */
  timeFromPerigeeH: number;
}

/**
 * Velocidad en el punto de la órbita donde la distancia al centro vale r, en la
 * rama de salida del perigeo. Usa el propagador del simulador sin J2 para medir
 * la rapidez en el instante exacto en que el satélite pasa por ese radio.
 */
export function speedAtRadius(el: OrbitElements, rKm: number): { kmS: number; tFromPerigeeS: number } {
  const ra = el.a * (1 + el.e);
  const rp = el.a * (1 - el.e);
  const r = Math.max(rp, Math.min(ra, rKm));
  const cosE = el.e > 1e-9 ? Math.max(-1, Math.min(1, (1 - r / el.a) / el.e)) : 1;
  const E = Math.acos(cosE);
  const M = E - el.e * Math.sin(E);
  const n = Math.sqrt(MU_EARTH / (el.a * el.a * el.a));
  const tFromPerigeeS = M / n;
  // Instante en que la anomalía media vale M (pasando por el perigeo en M = 0).
  const dM = (((M - el.M0) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  const ms = el.epoch + (dM / n) * 1000;
  const st = propagate(el, ms, false);
  return { kmS: st.speed, tFromPerigeeS };
}

/** Tabla del Laboratorio 2: apogeo, perigeo y cuatro puntos intermedios. */
export function lab2Table(sat: CourseSatellite, el: OrbitElements, pointsKm: number[]): Lab2Row[] {
  const ra = el.a * (1 + el.e);
  const rp = el.a * (1 - el.e);
  const entries: Array<[string, number]> = [
    ['Apogeo', ra],
    ['Perigeo', rp],
    ...pointsKm.slice(0, 4).map((r, i): [string, number] => [`Punto ${i + 1}`, r]),
  ];
  return entries.map(([point, r]) => {
    const rr = Math.max(rp, Math.min(ra, r));
    const sim = speedAtRadius(el, rr);
    return {
      kind: 'lab2',
      satId: sat.id,
      point,
      distanceKm: rr,
      visVivaKmH: visVivaKmS(rr, el.a) * 3600,
      simulatedKmH: sim.kmS * 3600,
      timeFromPerigeeH: sim.tFromPerigeeS / 3600,
    };
  });
}

/** Diámetros comerciales de antenas de recepción [cm]. */
export const COMMERCIAL_DISHES_CM = [45, 60, 65, 75, 80, 90, 100, 120, 150, 180, 240, 300, 360, 450];
/** Se acepta un diámetro comercial si le faltan como mucho 0,5 dB de ganancia respecto al requerido. */
export const LAB3_DISH_TOLERANCE_DB = 0.5;

/** Parámetros del criterio de antena recomendada del Laboratorio 3. */
export const LAB3_FREQ_GHZ = 12;
export const LAB3_EFFICIENCY = 0.65;
/** Potencia objetivo de la portadora a la entrada del LNB [dBW] (criterio deducido en el Lab. 3). */
export const LAB3_CARRIER_TARGET_DBW = -120;
export const LAB3_BANDWIDTH_HZ = 36e6;
/** Temperatura de sistema del receptor terreno del simulador (antena 50 K + LNB de 1,5 dB). */
export const LAB3_TSYS_K = GROUND_ANTENNA_TEMP_K + (Math.pow(10, 1.5 / 10) - 1) * 290;

/** Fila de la tabla del Laboratorio 3. */
export interface Lab3Row {
  kind: 'lab3';
  satId: string;
  satName: string;
  satLonDeg: number;
  station: string;
  stationLatDeg: number;
  stationLonDeg: number;
  /** PIRE leída en satbeams [dBW]. */
  eirpDbW: number;
  rangeKm: number;
  elevationDeg: number;
  azimuthDeg: number;
  /** Inclinación del LNB [°]; positivo = giro antihorario (convención de satbeams). */
  lnbTiltDeg: number;
  fsplDb: number;
  delayMs: number;
  /** Diámetro que cumple el criterio de portadora [cm]. */
  dishRequiredCm: number;
  /** Diámetro comercial recomendado [cm]. */
  dishCm: number;
  dishGainDbi: number;
  carrierDbW: number;
  cnDb: number;
}

/** Ángulo de inclinación del LNB (polarización) para un satélite GEO. */
export function lnbTiltDeg(stationLatDeg: number, stationLonDeg: number, satLonDeg: number): number {
  const dLon = (satLonDeg - stationLonDeg) * DEG;
  const lat = stationLatDeg * DEG;
  return -Math.atan(Math.sin(dLon) / Math.tan(lat)) / DEG;
}

/** Ganancia de un reflector parabólico [dBi]. */
export function dishGainDbi(diameterM: number, freqGHz = LAB3_FREQ_GHZ, efficiency = LAB3_EFFICIENCY): number {
  const lambda = C_LIGHT / (freqGHz * 1e9);
  return 10 * Math.log10(efficiency * Math.pow((Math.PI * diameterM) / lambda, 2));
}

export function lab3Row(sat: GeoSatellite, station: GroundStation, eirpDbW: number): Lab3Row {
  const lon = sat.lonDeg * DEG;
  const satEcef = { x: GEO_RADIUS_KM * Math.cos(lon), y: GEO_RADIUS_KM * Math.sin(lon), z: 0 };
  const look = observerLookAngles(satEcef, station.latDeg * DEG, station.lonDeg * DEG);
  const fspl = fsplDb(look.slantKm, LAB3_FREQ_GHZ);
  const lambda = C_LIGHT / (LAB3_FREQ_GHZ * 1e9);
  const gReq = LAB3_CARRIER_TARGET_DBW - eirpDbW + fspl;
  const dReq = (lambda / Math.PI) * Math.sqrt(Math.pow(10, gReq / 10) / LAB3_EFFICIENCY);
  const dReqCm = dReq * 100;
  const dMinCm = dReqCm * Math.pow(10, -LAB3_DISH_TOLERANCE_DB / 20);
  const dishCm = COMMERCIAL_DISHES_CM.find((d) => d >= dMinCm) ?? COMMERCIAL_DISHES_CM[COMMERCIAL_DISHES_CM.length - 1];
  const gDish = dishGainDbi(dishCm / 100);
  const carrier = eirpDbW - fspl + gDish;
  const noiseDbW = -228.6 + 10 * Math.log10(LAB3_TSYS_K) + 10 * Math.log10(LAB3_BANDWIDTH_HZ);
  return {
    kind: 'lab3',
    satId: sat.id,
    satName: sat.name,
    satLonDeg: sat.lonDeg,
    station: station.name,
    stationLatDeg: station.latDeg,
    stationLonDeg: station.lonDeg,
    eirpDbW,
    rangeKm: look.slantKm,
    elevationDeg: look.elevationDeg,
    azimuthDeg: look.azimuthDeg,
    lnbTiltDeg: lnbTiltDeg(station.latDeg, station.lonDeg, sat.lonDeg),
    fsplDb: fspl,
    delayMs: look.delayMs,
    dishRequiredCm: dReqCm,
    dishCm,
    dishGainDbi: gDish,
    carrierDbW: carrier,
    cnDb: carrier - noiseDbW,
  };
}

/** Distancia entre la estación y el satélite GEO con la estación sobre la esfera (comprobación). */
export function geoRangeCheckKm(station: GroundStation, sat: GeoSatellite): number {
  const p = geodeticToEcef(station.latDeg * DEG, station.lonDeg * DEG, 0);
  const lon = sat.lonDeg * DEG;
  return Math.hypot(GEO_RADIUS_KM * Math.cos(lon) - p.x, GEO_RADIUS_KM * Math.sin(lon) - p.y, -p.z);
}

export type PracticeRow = Lab1Row | Lab2Row | Lab3Row;

/** Columnas y valores para exportar cada práctica a CSV. */
export const PRACTICE_COLUMNS: Record<PracticeKind, string[]> = {
  lab1: ['satelite', 'apogeo_km', 'perigeo_km', 'inclinacion_deg', 'velocidad_kmh', 'v_perigeo_kmh', 'v_apogeo_kmh', 'periodo_min', 'tipo_orbita', 'hora_sim_utc'],
  lab2: ['satelite', 'punto', 'distancia_km', 'v_visviva_kmh', 'v_simulador_kmh', 't_desde_perigeo_h'],
  lab3: ['satelite', 'lon_sat_deg', 'estacion', 'lat_deg', 'lon_deg', 'pire_dbw', 'distancia_km', 'elevacion_deg', 'azimut_deg', 'lnb_tilt_deg', 'fspl_db', 'retardo_ms', 'antena_requerida_cm', 'antena_cm', 'g_antena_dbi', 'portadora_dbw', 'cn_db'],
};

const r = (v: number, d: number): number => Math.round(v * 10 ** d) / 10 ** d;

export function practiceValues(row: PracticeRow): Array<string | number> {
  switch (row.kind) {
    case 'lab1':
      return [row.satName, r(row.apogeeKm, 1), r(row.perigeeKm, 1), r(row.incDeg, 2), r(row.speedKmH, 1), r(row.speedPerigeeKmH, 1),
        r(row.speedApogeeKmH, 1), r(row.periodMin, 2), row.orbitType, row.simTimeIso];
    case 'lab2':
      return [row.satId, row.point, r(row.distanceKm, 1), r(row.visVivaKmH, 1), r(row.simulatedKmH, 1), r(row.timeFromPerigeeH, 3)];
    case 'lab3':
      return [row.satName, row.satLonDeg, row.station, row.stationLatDeg, row.stationLonDeg, row.eirpDbW, r(row.rangeKm, 1),
        r(row.elevationDeg, 2), r(row.azimuthDeg, 2), r(row.lnbTiltDeg, 2), r(row.fsplDb, 2), r(row.delayMs, 2),
        r(row.dishRequiredCm, 1), row.dishCm, r(row.dishGainDbi, 2), r(row.carrierDbW, 2), r(row.cnDb, 2)];
  }
}

export const PRACTICE_TITLES: Record<PracticeKind, string> = {
  lab1: 'Laboratorio 1 · Identificación de órbitas',
  lab2: 'Laboratorio 2 · Velocidad en una órbita HEO',
  lab3: 'Laboratorio 3 · Apuntamiento a satélites GEO',
};
