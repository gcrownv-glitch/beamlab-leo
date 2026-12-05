/**
 * Cálculo del haz activo cuantizado: patrón exacto con los pesos cuantizados, patrón
 * ideal de referencia, cortes y directividades. Es una función pura para poder correrla
 * en un Web Worker (quant.worker.ts) o, si no hay worker, en el hilo principal.
 */
import {
  type ArrayConfig,
  type Beam,
  type PatternCutPoint,
  type PatternGrid,
  cutFromWeights,
  gridDirectivity,
  patternFromWeights,
} from './array';
import { type QuantConfig, quantizedBeamWeights } from './quantization';

export interface QuantJob {
  cfg: ArrayConfig;
  beam: Beam;
  quant: QuantConfig;
  /** Lado de la rejilla (u, v) del patrón. */
  size: number;
  /** Ancho del corte en grados. */
  spanDeg: number;
}

export interface QuantJobOutput {
  pattern: PatternGrid;
  idealPattern: PatternGrid;
  cut: PatternCutPoint[];
  idealCut: PatternCutPoint[];
  directivityDb: number;
  idealDirectivityDb: number;
  phases: Float64Array;
  amps: Float64Array;
  computeMs: number;
}

const IDEAL: QuantConfig = { phaseBits: 0, ampBits: 0, phaseRmsDeg: 0, ampRmsDb: 0, seed: 0 };

export function runQuantJob(job: QuantJob): QuantJobOutput {
  const t0 = performance.now();
  const { cfg, beam, quant, size, spanDeg } = job;
  const qw = quantizedBeamWeights(cfg, beam, quant);
  const pattern = patternFromWeights(cfg, qw.re, qw.im, size, 1.05);
  const iw = quantizedBeamWeights(cfg, beam, IDEAL);
  const idealPattern = patternFromWeights(cfg, iw.re, iw.im, size, 1.05);
  const cut = cutFromWeights(cfg, qw.re, qw.im, beam, cfg.q, spanDeg, 481);
  const idealCut = cutFromWeights(cfg, iw.re, iw.im, beam, cfg.q, spanDeg, 481);
  return {
    pattern,
    idealPattern,
    cut,
    idealCut,
    directivityDb: gridDirectivity(pattern, cfg.q),
    idealDirectivityDb: gridDirectivity(idealPattern, cfg.q),
    phases: qw.phases,
    amps: qw.amps,
    computeMs: performance.now() - t0,
  };
}
