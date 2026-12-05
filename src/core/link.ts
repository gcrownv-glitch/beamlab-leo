import { C_LIGHT, DEG } from './constants';

export const GROUND_ANTENNA_TEMP_K = 50;
export const SAT_ANTENNA_TEMP_K = 290;
export const SAT_NOISE_FIGURE_DB = 2.5;

export interface LinkParams {
  slantKm: number;
  freqGHz: number;
  txPowerW: number;
  txGainDbi: number;
  rxGainDbi: number;
  noiseFigureDb: number;
  bandwidthMHz: number;
  bandwidthHz?: number;
  antennaTempK?: number;
  fixedTsysK?: number;
  fixedEirpDbW?: number;
  fixedExtraLossDb?: number;
  elevationDeg?: number;
  rainMarginDb?: number;
  atmosphericLossDb?: number;
  implementationMarginDb?: number;
  usersPerBeam?: number;
  coChannelCiDb?: number | null;
  /** Roll-off α del filtro: B = Rs·(1+α). Por defecto DEFAULT_ROLLOFF. */
  rolloff?: number;
}

/** Pérdida básica de transmisión en espacio libre según UIT-R P.525 [dB]. */
export function fsplDb(slantKm: number, freqGHz: number): number {
  const dM = Math.max(slantKm, 1) * 1000;
  const lambda = C_LIGHT / (Math.max(freqGHz, 1e-4) * 1e9);
  return 20 * Math.log10((4 * Math.PI * dM) / lambda);
}

/** Ganancia idealizada de un reflector parabólico G = 10 log10(η (π D / λ)²) [dBi]. */
export function reflectorGainDbi(diameterM: number, efficiency: number, freqGHz: number): number {
  const lambda = C_LIGHT / (Math.max(freqGHz, 1e-4) * 1e9);
  const ratio = (Math.PI * Math.max(0.05, diameterM)) / lambda;
  return 10 * Math.log10(Math.max(1e-4, efficiency) * ratio * ratio);
}

/** Ancho de haz a mitad de potencia aproximado θ_3dB ≈ 70 λ / D [°]. */
export function reflectorHpbwDeg(diameterM: number, freqGHz: number): number {
  const lambda = C_LIGHT / (Math.max(freqGHz, 1e-4) * 1e9);
  return (70 * lambda) / Math.max(0.05, diameterM);
}

/**
 * Umbrales de Es/N0 y eficiencia espectral de las tablas ETSI (canal AWGN
 * lineal ideal). Un módem real necesita además un margen de implementación,
 * que el presupuesto descuenta aparte.
 */
export const MODCODS = [
  // `minEsN0Db`: Es/N0 ideal en AWGN para operación casi sin errores con FECFRAME normal (64 800).
  // `spectralEfficiency`: bit/símbolo (por unidad de Rs, sin pilotos).
  // DVB-S2: ETSI EN 302 307-1 V1.4.1, Tabla 13. DVB-S2X: ETSI EN 302 307-2 V1.1.1, Tabla 20a.
  { name: 'QPSK 1/4', minEsN0Db: -2.35, spectralEfficiency: 0.490243 },
  { name: 'QPSK 1/2', minEsN0Db: 1.0, spectralEfficiency: 0.988858 },
  { name: 'QPSK 3/4', minEsN0Db: 4.03, spectralEfficiency: 1.487473 },
  { name: '8PSK 3/5', minEsN0Db: 5.5, spectralEfficiency: 1.779991 },
  { name: '8PSK 2/3', minEsN0Db: 6.62, spectralEfficiency: 1.980636 },
  { name: '8PSK 3/4', minEsN0Db: 7.91, spectralEfficiency: 2.228124 },
  { name: '16APSK 2/3', minEsN0Db: 8.97, spectralEfficiency: 2.637201 },
  { name: '16APSK 3/4', minEsN0Db: 10.21, spectralEfficiency: 2.966728 },
  { name: '32APSK 3/4', minEsN0Db: 12.73, spectralEfficiency: 3.703295 },
  { name: '32APSK 4/5', minEsN0Db: 13.64, spectralEfficiency: 3.951571 },
  { name: '64APSK 5/6', minEsN0Db: 16.55, spectralEfficiency: 4.933701 },
] as const;

/** Roll-off por defecto del filtro coseno alzado (DVB-S2X admite 0,05; 0,10; 0,15; 0,20; 0,25; 0,35). */
export const DEFAULT_ROLLOFF = 0.05;

/**
 * Frecuencia de subida emparejada para el modelo docente. En Ku se usa
 * 14 GHz para subir y 12 GHz para bajar; en banda K/Ka, 30/20 GHz. Las bandas
 * L y S se mantienen iguales. No modela duplexores ni planes de frecuencia
 * de un operador concreto.
 */
export function uplinkFrequencyGHz(downlinkGHz: number): number {
  if (downlinkGHz >= 11.5 && downlinkGHz <= 12.5) return 14;
  if (downlinkGHz >= 19 && downlinkGHz <= 21) return 30;
  return downlinkGHz;
}

export interface LinkResult {
  fsplDb: number;
  freqGHz: number;
  eirpDbW: number;
  pfdDbWm2: number;
  rxPowerDbm: number;
  noiseDbm: number;
  cn0DbHz: number;
  cnDb: number;
  ciDb: number | null;
  sinrDb: number;
  /** Es/N0 = C/N0 − 10 log10(Rs) [dB], la magnitud que comparan las tablas ETSI. */
  esN0Db: number;
  symbolRateMsps: number;
  rolloff: number;
  gtDbK: number;
  tsysK: number;
  extraLossDb: number;
  elevationDeg: number;
  delayMs: number;
  modcod: string;
  spectralEfficiency: number;
  throughputMbps: number;
  userThroughputMbps: number;
  outage: boolean;
  marginDb: number;
  slantKm: number;
}

const ZENITH_ATM_TABLE: readonly [number, number][] = [
  [1.6, 0.04],
  [2.2, 0.04],
  [12, 0.12],
  [14, 0.16],
  [20, 0.50],
  [30, 0.45],
];

/** Atenuación gaseosa atmosférica en cielo despejado (ITU-R P.676 aprox.) [dB]. */
export function atmosphericLossDb(freqGHz: number, elevationDeg: number): number {
  const table = ZENITH_ATM_TABLE;
  let zenithDb: number;
  if (freqGHz <= table[0][0]) {
    zenithDb = table[0][1];
  } else if (freqGHz >= table[table.length - 1][0]) {
    zenithDb = table[table.length - 1][1];
  } else {
    zenithDb = table[0][1];
    for (let i = 0; i < table.length - 1; i++) {
      const [f0, l0] = table[i];
      const [f1, l1] = table[i + 1];
      if (freqGHz >= f0 && freqGHz <= f1) {
        const t = (freqGHz - f0) / (f1 - f0);
        zenithDb = l0 + t * (l1 - l0);
        break;
      }
    }
  }
  const elev = Math.max(5, Math.min(90, elevationDeg));
  return zenithDb / Math.sin(elev * DEG);
}

/**
 * Presupuesto de enlace (bajada o subida).
 *
 * Modelo: espacio libre + pérdida atmosférica dependiente de frecuencia y
 * elevación + margen de lluvia, antena receptora con ganancia y temperatura de
 * sistema, y selección del MODCOD DVB-S2X más alto cuyo umbral de C/N se
 * cumple descontando el margen de implementación.
 */
export function linkBudget(p: LinkParams): LinkResult {
  const dM = Math.max(p.slantKm, 1) * 1000;
  const fspl = fsplDb(p.slantKm, p.freqGHz);
  const delayMs = (dM / C_LIGHT) * 1000;
  const eirpDbW = p.fixedEirpDbW !== undefined && Number.isFinite(p.fixedEirpDbW)
    ? p.fixedEirpDbW
    : 10 * Math.log10(Math.max(p.txPowerW, 1e-6)) + p.txGainDbi;
  const pfdDbWm2 = eirpDbW - 10 * Math.log10(4 * Math.PI * dM * dM);

  const elevationDeg = Math.max(0, Math.min(90, p.elevationDeg ?? 90));
  const rainDb = Math.max(0, p.rainMarginDb ?? 0);
  const atmDb = Math.max(0, p.atmosphericLossDb ?? atmosphericLossDb(p.freqGHz, elevationDeg));
  const extraLossDb = p.fixedExtraLossDb !== undefined && Number.isFinite(p.fixedExtraLossDb)
    ? Math.max(0, p.fixedExtraLossDb)
    : atmDb + rainDb;

  const rxPowerDbm = eirpDbW - fspl - extraLossDb + p.rxGainDbi + 30;

  // Temperatura de sistema: fija explícita o antena (50 K en tierra, 290 K en satélite) + receptor.
  const tantK = Math.max(1, p.antennaTempK ?? GROUND_ANTENNA_TEMP_K);
  const tsysK = p.fixedTsysK !== undefined && Number.isFinite(p.fixedTsysK)
    ? Math.max(1, p.fixedTsysK)
    : tantK + (Math.pow(10, p.noiseFigureDb / 10) - 1) * 290;
  const n0DbmHz = -174 + 10 * Math.log10(tsysK / 290);
  const bandwidthHz = p.bandwidthHz !== undefined && Number.isFinite(p.bandwidthHz)
    ? Math.max(1, p.bandwidthHz)
    : Math.max(1, p.bandwidthMHz) * 1e6;
  const noiseDbm = n0DbmHz + 10 * Math.log10(bandwidthHz);
  const cn0DbHz = rxPowerDbm - n0DbmHz;
  const cnDb = rxPowerDbm - noiseDbm;
  const gtDbK = p.rxGainDbi - 10 * Math.log10(tsysK);

  const ciDb = p.coChannelCiDb != null && Number.isFinite(p.coChannelCiDb) ? p.coChannelCiDb : null;
  const sinrDb = ciDb != null
    ? -10 * Math.log10(Math.pow(10, -cnDb / 10) + Math.pow(10, -ciDb / 10))
    : cnDb;
  // El canal ocupa B = Rs·(1+α). Los umbrales ETSI están en Es/N0, es decir, con el ruido
  // integrado en Rs y no en B: Es/N0 = C/N0 − 10 log10(Rs) = C/N + 10 log10(1+α).
  const rolloff = Math.max(0, Math.min(0.5, p.rolloff ?? DEFAULT_ROLLOFF));
  const symbolRateHz = bandwidthHz / (1 + rolloff);
  const esN0Db = cn0DbHz - 10 * Math.log10(symbolRateHz);
  const sinrEsDb = ciDb != null
    ? -10 * Math.log10(Math.pow(10, -esN0Db / 10) + Math.pow(10, -ciDb / 10))
    : esN0Db;
  const implementationMarginDb = Math.max(0, p.implementationMarginDb ?? 1);
  const effectiveEsN0Db = sinrEsDb - implementationMarginDb;
  let selected: (typeof MODCODS)[number] | null = null;
  for (const m of MODCODS) {
    if (effectiveEsN0Db >= m.minEsN0Db) selected = m;
  }

  const symbolRateMsps = Math.max(0.01, symbolRateHz / 1e6);
  const throughputMbps = selected ? symbolRateMsps * selected.spectralEfficiency : 0;
  const users = Math.max(1, p.usersPerBeam ?? 20);
  const userThroughputMbps = throughputMbps / users;
  const lowest = MODCODS[0];
  const marginDb = selected ? effectiveEsN0Db - selected.minEsN0Db : effectiveEsN0Db - lowest.minEsN0Db;

  return {
    fsplDb: fspl,
    freqGHz: p.freqGHz,
    eirpDbW,
    pfdDbWm2,
    rxPowerDbm,
    noiseDbm,
    cn0DbHz,
    cnDb,
    ciDb,
    sinrDb,
    esN0Db,
    symbolRateMsps,
    rolloff,
    gtDbK,
    tsysK,
    extraLossDb,
    elevationDeg,
    delayMs,
    modcod: selected?.name ?? 'sin enlace',
    spectralEfficiency: selected?.spectralEfficiency ?? 0,
    throughputMbps,
    userThroughputMbps,
    outage: !selected,
    marginDb,
    slantKm: p.slantKm,
  };
}
