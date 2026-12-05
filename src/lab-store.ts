/**
 * Persistencia local del laboratorio.
 *
 * No hay backend. La sesión vive en localStorage y el usuario se la lleva en
 * JSON. La web y Tauri tienen almacenamientos separados, así que el JSON es
 * también la forma de mover una práctica entre ambos.
 */
import {
  createSession,
  practiceToCsv,
  samplesToCsv,
  sessionVerificationCode,
  validateLabSession,
  type LabSession,
} from './core/lab';
import type { PracticeKind, PracticeRow } from './core/course-labs';
import { saveText, type SaveResult } from './save';

/** Resultado de comprobar el código de verificación de una sesión cargada. */
export type VerificationStatus = 'ok' | 'modified' | 'unsigned';

const STORAGE_KEY = 'beamlab:lab:session:v1';
const MAX_IMPORT_BYTES = 5 * 1024 * 1024;

export class LabStore {
  session: LabSession;

  constructor() {
    this.session = this.load() ?? createSession();
  }

  private load(): LabSession | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return validateLabSession(JSON.parse(raw));
    } catch {
      return null;
    }
  }

  save(): void {
    this.session.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.session));
    } catch {
      // almacenamiento lleno o no disponible: la sesión sigue en memoria
    }
  }

  reset(): LabSession {
    this.session = createSession();
    this.save();
    return this.session;
  }

  get verificationCode(): string {
    return sessionVerificationCode(this.session);
  }

  addPractice(row: PracticeRow): void {
    this.session.practices.push(row);
    this.save();
  }

  /** Reemplaza las filas de una práctica (el Lab. 2 se calcula como una tabla completa). */
  setPractice(kind: PracticeKind, rows: PracticeRow[]): void {
    this.session.practices = [...this.session.practices.filter((p) => p.kind !== kind), ...rows];
    this.save();
  }

  clearPractice(kind: PracticeKind): void {
    this.session.practices = this.session.practices.filter((p) => p.kind !== kind);
    this.save();
  }

  exportPracticeCsv(kind: PracticeKind): Promise<SaveResult> {
    return saveText(
      practiceToCsv(this.session, kind),
      `beamlab-${kind}-${stamp()}.csv`,
      'text/csv;charset=utf-8',
      false,
    );
  }

  updateFields(patch: Partial<Pick<LabSession, 'title' | 'course' | 'author' | 'notes' | 'studentCode'>>): void {
    Object.assign(this.session, patch);
    this.save();
  }

  addSample(sample: LabSession['samples'][number]): void {
    this.session.samples.push(sample);
    this.save();
  }

  removeSample(id: string): void {
    this.session.samples = this.session.samples.filter((s) => s.id !== id);
    this.save();
  }

  exportJson(): Promise<SaveResult> {
    this.session.verification = sessionVerificationCode(this.session);
    this.save();
    return saveText(
      JSON.stringify(this.session, null, 2),
      `beamlab-${this.session.title.replace(/[^\w-]+/g, '-').slice(0, 40)}-${stamp()}.json`,
      'application/json',
      false,
    );
  }

  exportCsv(): Promise<SaveResult> {
    return saveText(
      samplesToCsv(this.session),
      `beamlab-${stamp()}.csv`,
      'text/csv;charset=utf-8',
      false,
    );
  }

  async importJson(file: File): Promise<{ session: LabSession; status: VerificationStatus }> {
    if (file.size > MAX_IMPORT_BYTES) {
      throw new Error('El archivo excede el tamaño máximo permitido (5 MB).');
    }
    const text = await file.text();
    const session = validateLabSession(JSON.parse(text));
    const status: VerificationStatus = !session.verification
      ? 'unsigned'
      : session.verification === sessionVerificationCode(session) ? 'ok' : 'modified';
    this.session = session;
    this.save();
    return { session: this.session, status };
  }
}

const stamp = (): string => new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
