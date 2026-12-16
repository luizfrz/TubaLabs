import { useEffect, useRef, useState } from 'react';
import { Footer, Page } from '../components/Chrome';
import { KeyEditor } from '../components/KeyEditor';
import { NoteMap } from '../components/NoteMap';
import { ValveGroup } from '../ui/ValveGroup';
import { Staff } from '../ui/Staff';
import { READING_BPM, READING_NOTES, type ReadingNote, type Valve } from '../domain/music/notes';
import { isCorrect, normalize } from '../domain/music/fingering';
import { playNote } from '../lib/audio';
import { actionOf, keyName, useKeys } from '../lib/keys';

const KEY_NOTES = [READING_NOTES.find((n) => n.sounding === 'F2')!, ...READING_NOTES.slice(3)];

type Mod = '' | 'g' | 'f';

/** Nota de um dedilhado: normal = KEY_NOTES; G (grave) = a mais baixa; F (fino) = a mais alta. */
function pick(fingering: readonly Valve[], mod: Mod): ReadingNote | undefined {
  const list = mod === 'g' ? READING_NOTES : mod === 'f' ? [...READING_NOTES].reverse() : KEY_NOTES;
  return list.find((n) => isCorrect(fingering, n));
}

/** Atalho mostrado no cartão: "1+3", "G + 1+3", "F + 0". */
function shortcut(n: ReadingNote): string {
  const mod = (['', 'g', 'f'] as const).find((m) => pick(n.fingering, m) === n);
  if (mod === undefined) return '';
  const { keys } = useKeys.getState();
  const prefix = mod ? `${keyName(keys[mod === 'g' ? 'low' : 'high'])} + ` : '';
  const valves = n.fingering.map((v) => keyName(keys[`v${v}`])).join('+');
  return prefix + (valves || keyName(keys.open));
}

export default function Fingerings() {
  const [active, setActive] = useState<string>();
  const [beats, setBeats] = useState<1 | 2 | 3 | 4>(1);
  const seconds = (beats * 60) / READING_BPM;
  const [held, setHeld] = useState<Valve[]>([]);
  const keyMap = useKeys((s) => s.keys);
  const played = READING_NOTES.find((n) => n.sounding === active);

  // Uma nota por vez: a próxima só começa quando a atual termina.
  const busyUntil = useRef(0);
  const isBusy = () => Date.now() < busyUntil.current;
  const start = (sounding: string) => {
    if (isBusy()) return;
    busyUntil.current = Infinity; // trava já; o prazo conta a partir de quando o som sai
    setActive(sounding);
    void playNote(sounding, seconds)
      .then(() => (busyUntil.current = Date.now() + (seconds + 0.4) * 1000)) // 0.4 = soltura do sampler
      .catch(() => (busyUntil.current = 0));
  };

  useEffect(() => {
    let keys: Valve[] = [];
    let mod: Mod = '';
    let chord: number | undefined;
    const play = (next: Valve[]) => {
      if (isBusy()) return;
      keys = next;
      setHeld(next);
      // espera as outras teclas do mesmo dedilhado antes de tocar (e travar)
      clearTimeout(chord);
      chord = window.setTimeout(() => {
        const note = pick(next, mod);
        if (note) start(note.sounding);
      }, 80);
    };
    const valveOf = (key: string): Valve | undefined => {
      const action = actionOf(key);
      return action?.startsWith('v') ? (Number(action[1]) as Valve) : undefined;
    };
    const down = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const action = actionOf(e.key);
      if (action === 'low') mod = 'g';
      if (action === 'high') mod = 'f';
      if (action === 'open') return play([]);
      const v = valveOf(e.key);
      if (v) play(normalize([...keys, v]));
    };
    const up = (e: KeyboardEvent) => {
      const action = actionOf(e.key);
      if ((action === 'low' && mod === 'g') || (action === 'high' && mod === 'f')) mod = '';
      const v = valveOf(e.key);
      if (v) {
        keys = keys.filter((x) => x !== v);
        setHeld(keys);
      }
    };
    addEventListener('keydown', down);
    addEventListener('keyup', up);
    return () => {
      clearTimeout(chord);
      removeEventListener('keydown', down);
      removeEventListener('keyup', up);
    };
  }, [seconds]);

  return (
    <>
      <Page>
        <section className="flex flex-col gap-3 pb-2 pt-10 lg:pt-12">
          <p className="eyebrow m-0">REFERÊNCIA · DEDILHADOS</p>
          <h1 className="wonk m-0 font-display text-[40px] font-normal leading-[1.1] tracking-[-0.02em] sm:text-[60px] sm:leading-[66px]">
            Dedilhados da tuba <span className="font-music">♭</span>
          </h1>
          <p className="m-0 mb-8 max-w-[640px] text-[17px] leading-[25px] text-mute">
            A pauta mostra o som real. Cada cartão traz o nome que a banda usa (em destaque) e o som que realmente
            soa. Toque em um cartão ou use o teclado para ouvir.
          </p>
        </section>
        <div role="group" aria-label="Duração da nota" className="flex flex-wrap gap-2 pb-6">
          {([1, 2, 3, 4] as const).map((b) => (
            <button
              key={b}
              type="button"
              aria-pressed={b === beats}
              onClick={() => setBeats(b)}
              className={`rounded-full border-[1.5px] border-black bg-white px-4 py-2 text-[14px] text-black ${
                b === beats ? 'font-semibold outline outline-2 outline-black' : 'font-medium'
              }`}
            >
              {b} {b === 1 ? 'tempo' : 'tempos'}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-start gap-4 pb-10" aria-label="Pistos">
          <ValveGroup pressed={held} label={(v) => `Tecla ${keyName(keyMap[`v${v}`])}`} />
          {played && (
            <div role="status" className="flex w-[130px] flex-col items-center gap-1">
              <Staff note={played.sounding} variant="card" beats={beats} className="w-full" />
              <span className="wonk font-display text-[36px] font-semibold leading-[42px]">{played.band}</span>
            </div>
          )}
          <div className="flex flex-col gap-3">
            <p className="m-0 max-w-[260px] text-[14px] text-mute">
              Pistos: {([1, 2, 3] as const).map((v) => keyName(keyMap[`v${v}`])).join(' ')} · {keyName(keyMap.open)} =
              livre · {keyName(keyMap.low)} = grave · {keyName(keyMap.high)} = fino
            </p>
            <KeyEditor />
          </div>
          <table className="ml-auto border-separate border-spacing-0 atalhos rounded-[14px] bg-white pb-5 font-mono text-[17px] text-black outline outline-[1.5px] outline-black">
            <caption className="px-8 pb-3 pt-6 text-left text-[14px] font-medium tracking-[0.06em] opacity-70">ATALHOS</caption>
            <tbody>
              {READING_NOTES.map((n) => (
                <tr key={n.sounding}>
                  <td className="border-t border-black/40 py-2.5 pl-8 pr-10 font-medium">{shortcut(n)}</td>
                  <td className="border-t border-black/40 py-2.5 pr-8">{n.band}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <NoteMap beats={beats} activeSounding={active} onPlay={start} shortcut={shortcut} />
      </Page>
      <Footer version="TUBA·LAB — v0.1">Livre = nenhum pisto abaixado.</Footer>
    </>
  );
}
