import { describe, expect, it } from 'vitest';
import {
  classifyOrbit,
  COURSE_SATELLITES,
  courseOrbitElements,
  courseSatelliteById,
  GEO_SATELLITES,
  GROUND_STATIONS,
  lab1RowFromOrbit,
  lab2Table,
  lab3Row,
  periodMin,
  visVivaKmS,
} from '../src/core/course-labs';
import { createSession, practiceToCsv, sessionVerificationCode, validateLabSession } from '../src/core/lab';

const T = Date.UTC(2026, 11, 5, 15, 0, 0);
const geo = (id: string) => GEO_SATELLITES.find((s) => s.id === id)!;
const station = (id: string) => GROUND_STATIONS.find((s) => s.id === id)!;

describe('Prácticas del curso: Laboratorio 1', () => {
  it('reproduce apogeo, perigeo, inclinación y tipo de órbita de stuff in space', () => {
    const expected: Record<string, [number, string]> = {
      'icesat-2': [94.16, 'LEO, casi circular, polar'],
      'beidou-3m11': [773.25, 'MEO, casi circular, inclinada'],
      'amazonas-2': [1436.12, 'GEO, casi circular'],
      'vela-6': [6735.41, 'HEO, elíptica, inclinada'],
    };
    for (const sat of COURSE_SATELLITES.filter((s) => s.lab === 1)) {
      const row = lab1RowFromOrbit(sat, courseOrbitElements(sat, T), T);
      expect(row.apogeeKm).toBeCloseTo(sat.apogeeKm, 6);
      expect(row.perigeeKm).toBeCloseTo(sat.perigeeKm, 6);
      expect(row.incDeg).toBeCloseTo(sat.incDeg, 6);
      expect(row.orbitType).toBe(expected[sat.id][1]);
      // El periodo kepleriano difiere del de stuff in space en menos de 0,2 %.
      expect(Math.abs(row.periodMin / expected[sat.id][0] - 1)).toBeLessThan(0.002);
      // La velocidad instantánea queda entre la del apogeo y la del perigeo.
      expect(row.speedKmH).toBeGreaterThanOrEqual(row.speedApogeeKmH - 1);
      expect(row.speedKmH).toBeLessThanOrEqual(row.speedPerigeeKmH + 1);
    }
  });

  it('clasifica también órbitas ecuatoriales e inclinadas', () => {
    expect(classifyOrbit(550, 550, 53)).toBe('LEO, casi circular, inclinada');
    expect(classifyOrbit(600, 600, 97.8)).toBe('LEO, casi circular, polar');
  });
});

describe('Prácticas del curso: Laboratorio 2 (INTEGRAL)', () => {
  it('la velocidad del propagador coincide con vis-viva y con el cálculo del laboratorio', () => {
    const sat = courseSatelliteById('integral');
    const el = courseOrbitElements(sat, T);
    const rows = lab2Table(sat, el, [149309, 106371, 56371, 26371]);
    expect(rows.map((r) => r.point)).toEqual(['Apogeo', 'Perigeo', 'Punto 1', 'Punto 2', 'Punto 3', 'Punto 4']);
    for (const r of rows) expect(r.simulatedKmH).toBeCloseTo(r.visVivaKmH, 3);
    // Valores del Laboratorio 2 (Jupyter, R = 6371 km): la diferencia es menor a 0,1 %.
    const lab = [2037.6, 31250.6, 2348.4, 5783.2, 10935.8, 18112.9];
    rows.forEach((r, i) => expect(Math.abs(r.visVivaKmH / lab[i] - 1)).toBeLessThan(0.001));
    // Conservación del momento angular: r·v igual en apogeo y perigeo.
    expect(rows[0].distanceKm * rows[0].visVivaKmH).toBeCloseTo(rows[1].distanceKm * rows[1].visVivaKmH, 0);
    expect(periodMin(el.a)).toBeCloseTo(3832.8, 0);
    expect(visVivaKmS(el.a, el.a)).toBeCloseTo(Math.sqrt(398600.4418 / el.a), 9);
  });
});

describe('Prácticas del curso: Laboratorio 3 (satbeams)', () => {
  const cases: Array<[string, string, number, number, number, number, number, number]> = [
    // sat, estación, PIRE, distancia, elevación, azimut, LNB, antena satbeams [cm]
    ['amazonas-5', 'ucsp', 49, 36209.0, 67.2, 33.4, 31.86, 65],
    ['galaxy-3c', 'ucsp', 50.4, 36675.1, 56.9, 303.0, -53.53, 60],
    ['amazonas-5', 'gobernador-gregores', 46, 38310.4, 33.4, 12.2, 8.02, 80],
    ['galaxy-3c', 'gobernador-gregores', 34.4, 38674.4, 29.2, 328.5, -20.16, 360],
  ];
  it('reproduce los ángulos de apuntamiento y la inclinación del LNB de satbeams', () => {
    for (const [s, st, eirp, d, el, az, tilt] of cases) {
      const row = lab3Row(geo(s), station(st), eirp);
      expect(Math.abs(row.rangeKm - d)).toBeLessThan(15);
      expect(Math.abs(row.elevationDeg - el)).toBeLessThan(0.1);
      expect(Math.abs(row.azimuthDeg - az)).toBeLessThan(0.1);
      expect(row.lnbTiltDeg).toBeCloseTo(tilt, 1);
    }
  });
  it('la antena recomendada cumple el criterio de portadora con 0,5 dB de tolerancia', () => {
    const sizes = cases.map(([s, st, eirp]) => lab3Row(geo(s), station(st), eirp));
    expect(sizes.map((r) => r.dishCm)).toEqual([65, 60, 90, 360]);
    for (const r of sizes) expect(r.carrierDbW).toBeGreaterThan(-120.5);
  });
});

describe('Etiqueta de autenticación y código de verificación', () => {
  it('cambia si se edita la sesión y se exporta en el CSV de la práctica', () => {
    const s = createSession();
    s.studentCode = '2021-123456';
    s.practices.push(lab3Row(geo('amazonas-5'), station('ucsp'), 49));
    const code = sessionVerificationCode(s);
    expect(code).toMatch(/^BL-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/);
    const csv = practiceToCsv(s, 'lab3');
    expect(csv.split('\n')[0]).toContain('codigo_verificacion');
    expect(csv).toContain(code);
    expect(csv).toContain('2021-123456');
    const edited = structuredClone(s);
    (edited.practices[0] as { eirpDbW: number }).eirpDbW = 52;
    expect(sessionVerificationCode(edited)).not.toBe(code);
    const other = structuredClone(s);
    other.studentCode = '2021-999999';
    expect(sessionVerificationCode(other)).not.toBe(code);
  });
  it('carga sesiones anteriores sin prácticas ni código', () => {
    const s = createSession() as unknown as Record<string, unknown>;
    delete s.studentCode;
    delete s.practices;
    const v = validateLabSession(JSON.parse(JSON.stringify(s)));
    expect(v.studentCode).toBe('');
    expect(v.practices).toEqual([]);
  });
  it('valida y conserva las filas de las prácticas al recargar el JSON', () => {
    const s = createSession();
    const sat = courseSatelliteById('integral');
    s.practices.push(...lab2Table(sat, courseOrbitElements(sat, T), [149309]));
    s.verification = sessionVerificationCode(s);
    const v = validateLabSession(JSON.parse(JSON.stringify(s)));
    expect(v.practices.length).toBe(3);
    expect(sessionVerificationCode(v)).toBe(s.verification);
  });
});

import { computeBasePattern, computeMetrics, type ArrayConfig } from '../src/core/array';

describe('Nivel de lóbulo lateral medido después del primer nulo', () => {
  it('16×16 al nadir: uniforme −13,3 dB, Kaiser −20,1 dB y Hann −31,9 dB', () => {
    const base: ArrayConfig = { n: 16, dx: 0.5, dy: 0.5, freqGHz: 12, taper: 'uniform', q: 1, efficiency: 0.65 };
    const beam = { id: 0, u: 0, v: 0, amp: 1, color: 0 };
    const sll = (taper: ArrayConfig['taper']) => {
      const cfg = { ...base, taper };
      return computeMetrics(cfg, computeBasePattern(cfg), beam).sllDb;
    };
    expect(sll('uniform')).toBeCloseTo(-13.3, 0);
    expect(sll('kaiser30')).toBeCloseTo(-20.1, 0);
    expect(sll('hann')).toBeLessThan(-30);
    expect(sll('hann')).toBeGreaterThan(-33);
  });
});
