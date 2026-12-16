import { READING_NOTES, formatSounding, type ReadingNote } from '../domain/music/notes';
import { fingeringLabel } from '../domain/music/fingering';
import { playNote } from '../lib/audio';
import { Dot, Legend, SectionTitle } from './Chrome';
import { Staff } from '../ui/Staff';
import { Acc, ValveDots } from '../ui';

/** Mapa de dedilhado: Fá1 a Si♭2, com o nome da banda em destaque e "soa X". */
export function NoteMap({
  activeSounding,
  onPlay,
  shortcut,
  beats,
}: {
  activeSounding?: string;
  onPlay?: (sounding: string) => void;
  shortcut?: (n: ReadingNote) => string;
  beats?: 1 | 2 | 3 | 4;
}) {
  return (
    <section aria-labelledby="mapa-titulo">
      <SectionTitle
        eyebrow="MAPA DE DEDILHADO"
        title={<span id="mapa-titulo">Escala de Si bemol maior: Fá1 a Si bemol 2</span>}
        aside={
          <Legend>
            <span className="flex items-center gap-2">
              <Dot filled /> Pressionado
            </span>
            <span className="flex items-center gap-2">
              <Dot filled={false} /> Solto
            </span>
            <span className="font-mono text-[11px] tracking-[0.04em] text-mute">NOTA · SOM REAL</span>
          </Legend>
        }
      />
      <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 pb-14 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-11">
        {READING_NOTES.map((n) => {
          const active = n.sounding === activeSounding;
          // em Dedilhados (onPlay) o cartão tocado fica claro, só com borda grossa
          const dark = active && !onPlay;
          const ink = dark ? 'text-snow' : 'text-black';
          return (
            <li key={n.sounding} className="flex">
              <button
                type="button"
                onClick={() => {
                  if (onPlay) return onPlay(n.sounding);
                  void playNote(n.sounding).catch(() => undefined);
                }}
                aria-label={`${n.band}, soa ${formatSounding(n.sounding)}, ${fingeringLabel(n.fingering)}. Ouvir.`}
                data-active={active}
                className={`flex w-full flex-1 flex-col items-center gap-[10px] rounded-[14px] border-[1.5px] border-black px-3 pb-[18px] pt-4 ${
                  dark ? 'bg-black' : 'bg-white'
                } ${ink} ${active && !dark ? 'outline outline-4 outline-black' : ''}`}
              >
                <Staff note={n.sounding} variant="card" invert={dark} beats={beats} className="w-[86px] max-w-full" />
                <span className="wonk font-display text-[22px] font-semibold leading-[26px]">{n.band}</span>
                <span className={`font-mono text-[11px] leading-4 tracking-[0.02em] ${dark ? 'text-snow/75' : 'text-mute'}`}>
                  <Acc>{`soa ${formatSounding(n.sounding)}`}</Acc>
                </span>
                <ValveDots fingering={n.fingering} invert={dark} />
                <span className="font-mono text-[12px] font-medium">{fingeringLabel(n.fingering).replace(/ /g, '')}</span>
                {shortcut && (
                  <span className={`rounded border px-1.5 font-mono text-[10px] ${dark ? 'border-snow/60' : 'border-black/40'}`}>
                    Tecla {shortcut(n)}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
