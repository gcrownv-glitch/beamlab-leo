import { describe, expect, it } from 'vitest';
import { nextFrameDeadline } from '../src/frame-pacing';

function simulate(monitorHz: number, cap: number, seconds = 5): number {
  const period = 1000 / monitorHz;
  let deadline = 0;
  let drawn = 0;
  for (let t = 0; t < seconds * 1000; t += period) {
    const next = nextFrameDeadline(t, deadline, 1000 / cap);
    if (next !== null) {
      deadline = next;
      drawn++;
    }
  }
  return drawn / seconds;
}

describe('Limitador de FPS', () => {
  it('con tope 120 en un monitor de 144 Hz entrega ~120 FPS, no ~72', () => {
    expect(simulate(144, 120)).toBeGreaterThan(115);
  });
  it('respeta el tope cuando el monitor es más rápido', () => {
    expect(simulate(240, 60)).toBeGreaterThan(58);
    expect(simulate(240, 60)).toBeLessThan(62);
    expect(simulate(165, 120)).toBeGreaterThan(115);
    expect(simulate(165, 120)).toBeLessThan(122);
  });
  it('si el tope supera la frecuencia del monitor se dibujan todos los cuadros', () => {
    expect(simulate(60, 120)).toBeGreaterThan(59);
    expect(simulate(144, 0.0001 + 1000)).toBeGreaterThan(143);
  });
});

import { Engine } from '../src/engine';
import { defaultState } from '../src/state';

describe('Máscara del mapa de ganancia acotada por recuadro (u, v)', () => {
  it('en modo puntual da el mismo mapa que el recorrido completo, también si la huella pasa el horizonte', () => {
    let boxes = 0;
    const build = (disableBox: boolean, offsetSec: number) => {
      const st = defaultState();
      const eng = new Engine(st);
      const priv = eng as unknown as { circleUvBox: (...a: unknown[]) => unknown };
      if (disableBox) priv.circleUvBox = () => null;
      else {
        const orig = priv.circleUvBox.bind(eng);
        priv.circleUvBox = (...a: unknown[]) => {
          const r = orig(...a);
          if (r) boxes++;
          return r;
        };
      }
      eng.state.simTime += offsetSec * 1000;
      eng.setSpotTarget(-12.05, -77.04);
      eng.update(performance.now() + 1000);
      return eng.derived.gainMap;
    };
    let compared = 0;
    // Del paso cercano al cenit hasta elevaciones bajas, donde la huella crece y cruza el horizonte.
    for (const off of [0, 60, 120, 180, 240, 300, 360]) {
      const fast = build(false, off);
      const full = build(true, off);
      expect(fast.data.length).toBe(full.data.length);
      if (full.size <= 1) continue;
      let diff = 0;
      for (let i = 0; i < full.data.length; i++) {
        if (full.data[i] !== fast.data[i] || full.rgba[i * 4 + 3] !== fast.rgba[i * 4 + 3]) diff++;
      }
      expect(diff, `offset ${off} s`).toBe(0);
      compared++;
    }
    expect(compared).toBeGreaterThan(3);
    expect(boxes).toBeGreaterThan(3);
  });
});

import { runQuantJob, type QuantJob, type QuantJobOutput } from '../src/core/quant-job';

describe('Cálculo cuantizado fuera del hilo principal', () => {
  it('el primer cálculo es síncrono y los siguientes se aplican cuando llega el resultado', () => {
    const s = defaultState();
    s.quant.mode = 'realtime';
    const eng = new Engine(s);
    const pending: Array<() => void> = [];
    let jobs = 0;
    eng.setQuantRunner((job: QuantJob, done: (o: QuantJobOutput | null) => void) => {
      jobs++;
      pending.push(() => done(runQuantJob(job)));
      return true;
    });
    let t = performance.now();
    eng.update((t += 1000));
    const first = eng.derived.quant;
    expect(first).not.toBeNull();
    // El satélite avanza y el haz se reapunta solo: el trabajo va al ejecutor y no bloquea el cuadro.
    eng.state.simTime += 20_000;
    eng.update((t += 1000));
    eng.update((t += 1000));
    expect(jobs).toBe(1);
    expect(pending.length).toBe(1);
    pending.shift()!();
    eng.update((t += 1000));
    expect(eng.derived.quant).not.toBeNull();
    expect(eng.derived.quant!.computeMs).toBeGreaterThan(0);
  });
});
