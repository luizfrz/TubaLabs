import { create } from 'zustand';
import {
  GUIDED_SCALE,
  READING_NOTES,
  READING_SESSION_LENGTH,
  type ReadingNote,
  type Valve,
} from '../domain/music/notes';
import { isCorrect, normalize } from '../domain/music/fingering';
import { drawQueue, mulberry32, seedFromUrl } from '../lib/rng';
import { recordAnswer, recordSession, saveGuided, type PracticeMode } from '../db/db';

export type Status = 'answering' | 'right' | 'wrong' | 'done';

interface SessionState {
  mode: PracticeMode;
  queue: number[];
  index: number;
  pressed: Valve[];
  status: Status;
  correct: number;
  answered: number;
  streak: number;
  startedAt: number;
  finishedAt: number | null;
  metronomeOn: boolean;

  guidedIndex: number;
  guidedVisited: number[];

  startSession: (mode?: PracticeMode) => void;
  toggleValve: (v: Valve) => void;
  clear: () => void;
  confirm: () => void;
  next: () => void;
  setMetronome: (on: boolean) => void;

  setGuided: (i: number) => void;
  hydrateGuided: (visited: number[], last: number) => void;
}

function buildQueue(): number[] {
  const seed = seedFromUrl();
  const rng = seed === null ? Math.random : mulberry32(seed);
  return drawQueue(READING_NOTES.length, READING_SESSION_LENGTH, rng);
}

export const currentNote = (s: Pick<SessionState, 'queue' | 'index'>): ReadingNote =>
  READING_NOTES[s.queue[s.index] ?? 0]!;

export const useSession = create<SessionState>((set, get) => ({
  mode: 'leitura',
  queue: buildQueue(),
  index: 0,
  pressed: [],
  status: 'answering',
  correct: 0,
  answered: 0,
  streak: 0,
  startedAt: Date.now(),
  finishedAt: null,
  metronomeOn: false,

  guidedIndex: 0,
  guidedVisited: [0],

  startSession: (mode) =>
    set((s) => ({
      mode: mode ?? s.mode,
      queue: buildQueue(),
      index: 0,
      pressed: [],
      status: 'answering',
      correct: 0,
      answered: 0,
      streak: 0,
      startedAt: Date.now(),
      finishedAt: null,
    })),

  toggleValve: (v) =>
    set((s) => {
      if (s.status !== 'answering') return s;
      const has = s.pressed.includes(v);
      return { pressed: normalize(has ? s.pressed.filter((x) => x !== v) : [...s.pressed, v]) };
    }),

  clear: () => set((s) => (s.status === 'answering' ? { pressed: [] } : s)),

  confirm: () => {
    const s = get();
    if (s.status !== 'answering') return;
    const note = currentNote(s);
    const ok = isCorrect(s.pressed, note);
    void recordAnswer(s.mode, note.sounding, ok);
    set({
      status: ok ? 'right' : 'wrong',
      correct: s.correct + (ok ? 1 : 0),
      answered: s.answered + 1,
      streak: ok ? s.streak + 1 : 0,
    });
  },

  next: () => {
    const s = get();
    if (s.status === 'answering') return;
    if (s.index + 1 >= s.queue.length) {
      const finishedAt = Date.now();
      void recordSession({
        finishedAt,
        mode: s.mode,
        total: s.answered,
        correct: s.correct,
        durationMs: finishedAt - s.startedAt,
      });
      set({ status: 'done', finishedAt });
      return;
    }
    set({ index: s.index + 1, pressed: [], status: 'answering' });
  },

  setMetronome: (metronomeOn) => set({ metronomeOn }),

  setGuided: (i) => {
    const guidedIndex = Math.max(0, Math.min(GUIDED_SCALE.length - 1, i));
    const guidedVisited = [...new Set([...get().guidedVisited, guidedIndex])].sort((a, b) => a - b);
    set({ guidedIndex, guidedVisited });
    void saveGuided(guidedVisited, guidedIndex);
  },

  hydrateGuided: (visited, last) => set({ guidedVisited: visited, guidedIndex: last }),
}));
