import { runQuantJob, type QuantJob, type QuantJobOutput } from '../core/quant-job';

export interface QuantWorkerRequest {
  id: number;
  job: QuantJob;
}

export type QuantWorkerResponse =
  | { id: number; ok: true; output: QuantJobOutput }
  | { id: number; ok: false; error: string };

const workerScope = self as unknown as {
  onmessage: ((ev: MessageEvent<QuantWorkerRequest>) => void) | null;
  postMessage: (msg: QuantWorkerResponse, transfer?: Transferable[]) => void;
};

workerScope.onmessage = (ev: MessageEvent<QuantWorkerRequest>) => {
  const { id, job } = ev.data;
  try {
    const output = runQuantJob(job);
    const bufs = new Set<ArrayBuffer>([
      output.pattern.power.buffer as ArrayBuffer,
      output.idealPattern.power.buffer as ArrayBuffer,
      output.phases.buffer as ArrayBuffer,
      output.amps.buffer as ArrayBuffer,
    ]);
    workerScope.postMessage({ id, ok: true, output }, Array.from(bufs));
  } catch (err) {
    workerScope.postMessage({ id, ok: false, error: err instanceof Error ? err.message : String(err) });
  }
};
