import { describe, expect, it } from 'vitest';
import { DEFAULT_ROLLOFF, linkBudget, MODCODS } from '../src/core/link';

const base = {
  slantKm: 550,
  freqGHz: 12,
  txPowerW: 20,
  txGainDbi: 26.2,
  rxGainDbi: 34,
  noiseFigureDb: 1.5,
  bandwidthMHz: 100,
  elevationDeg: 60,
  usersPerBeam: 20,
};

describe('presupuesto de enlace', () => {
  it('terminal VSAT 0.6 m cierra con 64APSK 5/6 y ~470 Mbps por haz (Rs = B/1,05)', () => {
    const l = linkBudget(base);
    expect(l.outage).toBe(false);
    expect(l.cnDb).toBeGreaterThan(20);
    expect(l.modcod).toBe('64APSK 5/6');
    expect(l.symbolRateMsps).toBeCloseTo(100 / 1.05, 9);
    expect(l.throughputMbps).toBeCloseTo((100 / 1.05) * 4.933701, 6);
    expect(l.userThroughputMbps).toBeCloseTo(l.throughputMbps / 20, 9);
    expect(l.gtDbK).toBeGreaterThan(10);
  });

  it('una antena isotrópica de 0 dBi queda en outage', () => {
    const l = linkBudget({ ...base, rxGainDbi: 0, noiseFigureDb: 2 });
    expect(l.outage).toBe(true);
    expect(l.modcod).toBe('sin enlace');
    expect(l.throughputMbps).toBe(0);
    expect(l.userThroughputMbps).toBe(0);
  });

  it('la lluvia reduce el C/N y puede bajar el MODCOD', () => {
    const clear = linkBudget(base);
    const rain = linkBudget({ ...base, rainMarginDb: 15 });
    expect(rain.cnDb).toBeLessThan(clear.cnDb - 14);
    expect(rain.modcod).not.toBe(clear.modcod);
  });

  it('el ancho de banda escala la capacidad agregada', () => {
    const l100 = linkBudget(base);
    const l200 = linkBudget({ ...base, bandwidthMHz: 200 });
    expect(l200.throughputMbps).toBeCloseTo(l100.throughputMbps * 2, 6);
    expect(l200.cnDb).toBeLessThan(l100.cnDb);
  });

  it('usa los umbrales Es/N0 de ETSI EN 302 307-1/-2 y Es/N0 = C/N + 10 log10(1+α)', () => {
    const byName = Object.fromEntries(MODCODS.map((m) => [m.name, m]));
    expect(byName['QPSK 1/4'].minEsN0Db).toBe(-2.35);
    expect(byName['8PSK 2/3'].minEsN0Db).toBe(6.62);
    expect(byName['8PSK 3/4'].minEsN0Db).toBe(7.91);
    expect(byName['32APSK 4/5'].minEsN0Db).toBe(13.64);
    expect(byName['64APSK 5/6'].minEsN0Db).toBe(16.55);
    expect(byName['64APSK 5/6'].spectralEfficiency).toBe(4.933701);
    for (let i = 1; i < MODCODS.length; i++) {
      expect(MODCODS[i].minEsN0Db).toBeGreaterThan(MODCODS[i - 1].minEsN0Db);
      expect(MODCODS[i].spectralEfficiency).toBeGreaterThan(MODCODS[i - 1].spectralEfficiency);
    }
    const l = linkBudget(base);
    expect(l.rolloff).toBe(DEFAULT_ROLLOFF);
    expect(l.esN0Db - l.cnDb).toBeCloseTo(10 * Math.log10(1 + DEFAULT_ROLLOFF), 9);
    const wide = linkBudget({ ...base, rolloff: 0.35 });
    expect(wide.throughputMbps).toBeCloseTo((100 / 1.35) * 4.933701, 6);
  });
});
