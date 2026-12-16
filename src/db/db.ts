import Dexie, { type Table } from 'dexie';

export type PracticeMode = 'leitura' | 'dedilhado' | 'ouvido';

export interface SessionRecord {
  id?: number;
  finishedAt: number;
  mode: PracticeMode;
  total: number;
  correct: number;
  durationMs: number;
}

/** Acertos/erros acumulados por nota (som real) e modo. */
export interface NoteStat {
  key: string; // `${mode}:${sounding}`
  mode: PracticeMode;
  sounding: string;
  correct: number;
  wrong: number;
}

export interface GuidedProgress {
  id: 'guided';
  /** Índices (0–7) já ouvidos/visitados. */
  visited: number[];
  last: number;
}

class TubaLabDB extends Dexie {
  sessions!: Table<SessionRecord, number>;
  noteStats!: Table<NoteStat, string>;
  guided!: Table<GuidedProgress, string>;

  constructor(name = 'tubalab') {
    super(name);
    this.version(1).stores({
      sessions: '++id, finishedAt, mode',
      noteStats: 'key, mode, sounding',
      guided: 'id',
    });
  }
}

export const db = new TubaLabDB();

/** Falhas de armazenamento (modo privado etc.) nunca devem quebrar a prática. */
async function safe<T>(fn: () => Promise<T>): Promise<T | undefined> {
  try {
    return await fn();
  } catch (e) {
    console.warn('[tubalab] persistência indisponível', e);
    return undefined;
  }
}

export function recordAnswer(mode: PracticeMode, sounding: string, correct: boolean) {
  return safe(() =>
    db.transaction('rw', db.noteStats, async () => {
      const key = `${mode}:${sounding}`;
      const row = (await db.noteStats.get(key)) ?? { key, mode, sounding, correct: 0, wrong: 0 };
      if (correct) row.correct += 1;
      else row.wrong += 1;
      await db.noteStats.put(row);
    }),
  );
}

export function recordSession(rec: Omit<SessionRecord, 'id'>) {
  return safe(() => db.sessions.add(rec));
}

export function saveGuided(visited: number[], last: number) {
  return safe(() => db.guided.put({ id: 'guided', visited, last }));
}

export async function loadGuided(): Promise<GuidedProgress | undefined> {
  return safe(() => db.guided.get('guided'));
}

export interface ProgressSummary {
  sessions: SessionRecord[];
  stats: NoteStat[];
}

export async function loadProgress(): Promise<ProgressSummary> {
  const [sessions, stats] = await Promise.all([
    safe(() => db.sessions.orderBy('finishedAt').reverse().limit(30).toArray()),
    safe(() => db.noteStats.toArray()),
  ]);
  return { sessions: sessions ?? [], stats: stats ?? [] };
}

export function resetProgress() {
  return safe(() => Promise.all([db.sessions.clear(), db.noteStats.clear(), db.guided.clear()]));
}
