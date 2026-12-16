import type * as ToneNS from 'tone';
import { SAMPLE_FILES } from '../domain/music/notes';

/** Duração máxima dos arquivos (ver scripts/prepare-audio.sh). */
export const CLIP_SECONDS = 4;

// O Tone.js é carregado sob demanda: cria o AudioContext só depois de um gesto do usuário
// e mantém o bundle inicial pequeno.
let tonePromise: Promise<typeof ToneNS> | null = null;
const getTone = () => (tonePromise ??= import('tone'));

function audioExt(): 'ogg' | 'mp3' {
  if (typeof Audio === 'undefined') return 'mp3';
  return new Audio().canPlayType('audio/ogg; codecs="vorbis"') === 'probably' ? 'ogg' : 'mp3';
}

let sampler: ToneNS.Sampler | null = null;
let loading: Promise<ToneNS.Sampler> | null = null;

/** Cria o Sampler uma única vez; resolve quando todos os arquivos carregarem. */
export function loadSampler(): Promise<ToneNS.Sampler> {
  if (sampler) return Promise.resolve(sampler);
  if (loading) return loading;
  const ext = audioExt();
  const urls = Object.fromEntries(Object.entries(SAMPLE_FILES).map(([note, file]) => [note, `${file}.${ext}`]));
  loading = getTone().then(
    (Tone) =>
      new Promise<ToneNS.Sampler>((resolve, reject) => {
        const s = new Tone.Sampler({
          urls,
          baseUrl: `${import.meta.env.BASE_URL}audio/`,
          release: 0.4,
          onload: () => {
            sampler = s;
            resolve(s);
          },
          onerror: (e) => {
            loading = null;
            reject(e);
          },
        }).toDestination();
      }),
  );
  return loading;
}

/** Deve ser chamado dentro de um gesto do usuário (política de autoplay). */
export async function unlockAudio(): Promise<void> {
  const Tone = await getTone();
  await Tone.start();
}

/** Toca a nota de referência (som real, ex.: "Bb1"). */
export async function playNote(sounding: string, seconds = CLIP_SECONDS - 0.4): Promise<void> {
  await unlockAudio();
  const s = await loadSampler();
  s.releaseAll();
  s.triggerAttackRelease(sounding, seconds);
}

export function stopNote(): void {
  sampler?.releaseAll();
}

// ---------------------------------------------------------------------------
// Metrônomo
// ---------------------------------------------------------------------------

let click: ToneNS.MembraneSynth | null = null;
let clickLoop: ToneNS.Loop | null = null;
let beatCount = 0;
let metronomeToken = 0;

export function isMetronomeRunning(): boolean {
  return clickLoop !== null;
}

/** Inicia o metrônomo. `onBeat` é chamado a cada tempo (0 = primeiro do compasso de 4). */
export async function startMetronome(bpm: number, onBeat?: (beat: number) => void): Promise<void> {
  const token = ++metronomeToken;
  await unlockAudio();
  const Tone = await getTone();
  if (token !== metronomeToken) return; // foi parado/reiniciado enquanto carregava
  stopMetronome(false);
  click ??= new Tone.MembraneSynth({
    pitchDecay: 0.008,
    octaves: 2,
    envelope: { attack: 0.001, decay: 0.08, sustain: 0, release: 0.02 },
    volume: -8,
  }).toDestination();
  const transport = Tone.getTransport();
  transport.bpm.value = bpm;
  beatCount = 0;
  clickLoop = new Tone.Loop((time) => {
    const beat = beatCount % 4;
    click!.triggerAttackRelease(beat === 0 ? 'C5' : 'G4', '32n', time);
    if (onBeat) Tone.getDraw().schedule(() => onBeat(beat), time);
    beatCount += 1;
  }, '4n').start(0);
  transport.start();
}

export function stopMetronome(invalidatePending = true): void {
  if (invalidatePending) metronomeToken += 1;
  clickLoop?.stop().dispose();
  clickLoop = null;
  void tonePromise?.then((Tone) => {
    if (clickLoop === null) {
      Tone.getTransport().stop();
      Tone.getTransport().cancel();
    }
  });
}
