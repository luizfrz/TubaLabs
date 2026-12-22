import { useEffect, useRef, useState } from 'react';
import {
  AIR_CHIP_FAST,
  AIR_CHIP_NORMAL,
  AIR_TEXT_FAST,
  AIR_TEXT_NORMAL,
  GUIDED_BPM,
  GUIDED_SCALE,
  HOLD_TEXT,
  LIP_LEVELS,
  formatSounding,
  type GuidedNote,
} from '../domain/music/notes';
import { loadGuided } from '../db/db';
import { Dot, Footer, Legend, Page, SectionTitle } from '../components/Chrome';
import { ValveGroup } from '../ui/ValveGroup';
import { Staff } from '../ui/Staff';
import { Acc, Button, Chip, LipLevel, ValveDots } from '../ui';
import { fingeringLabel, fingeringPhrase } from '../domain/music/fingering';
import { CLIP_SECONDS, isMetronomeRunning, playNote, startMetronome, stopMetronome } from '../lib/audio';
import { useSession } from '../store/session';

const WAVE = [
  3, 6, 9, 16, 18, 25, 28, 27, 29, 24, 29, 21, 28, 20, 27, 22, 25, 23, 23, 23, 21, 23, 18, 23, 16, 22, 16, 21, 17, 19,
  18, 17, 18, 15, 17, 13, 17, 12, 15, 12, 14, 12, 13, 12, 11, 12, 9, 11, 8, 10, 7, 9, 7, 8, 7, 7,
];

const play = (sounding: string) => void playNote(sounding).catch(() => undefined);

function pistonsHeading(note: GuidedNote): string {
  return note.fingering.length === 0
    ? 'PISTOS · NENHUM PRESSIONADO (LIVRE)'
    : `PISTOS · ${fingeringLabel(note.fingering)} PRESSIONADOS`;
}

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

function howTo(note: GuidedNote): string[] {
  return [
    note.fingering.length === 0 ? 'Solte todos os pistos (livre).' : `${fingeringPhrase(note.fingering)}: abaixe e mantenha.`,
    note.lip === 1 ? 'Lábio frouxo: deixe vibrar devagar, sem apertar.' : `Lábio ${LIP_LEVELS[note.lip].label.toLowerCase()}: ${lowerFirst(LIP_LEVELS[note.lip].description)}`,
    note.fastAir || note.lip === 5 ? AIR_TEXT_FAST : AIR_TEXT_NORMAL,
    HOLD_TEXT,
  ];
}

export default function Guided() {
  const index = useSession((s) => s.guidedIndex);
  const visited = useSession((s) => s.guidedVisited);
  const setGuided = useSession((s) => s.setGuided);
  const hydrateGuided = useSession((s) => s.hydrateGuided);
  const metronomeOn = useSession((s) => s.metronomeOn);
  const setMetronome = useSession((s) => s.setMetronome);

  const note = GUIDED_SCALE[index]!;
  const nextNote = GUIDED_SCALE[index + 1];
  const lip = LIP_LEVELS[note.lip];
  const fast = note.fastAir === true;

  // Recupera o progresso salvo (uma vez).
  useEffect(() => {
    let alive = true;
    void loadGuided().then((p) => {
      if (alive && p) hydrateGuided(p.visited, p.last);
    });
    return () => {
      alive = false;
    };
  }, [hydrateGuided]);

  // Player de referência: anima a barra de progresso durante o clipe.
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const raf = useRef(0);
  const startedAt = useRef(0);
  const tick = () => {
    const el = (performance.now() - startedAt.current) / 1000;
    if (el >= CLIP_SECONDS) {
      setT(CLIP_SECONDS);
      setPlaying(false);
      return;
    }
    setT(el);
    raf.current = requestAnimationFrame(tick);
  };
  const playReference = () => {
    cancelAnimationFrame(raf.current);
    startedAt.current = performance.now();
    setPlaying(true);
    setT(0);
    raf.current = requestAnimationFrame(tick);
    play(note.sounding);
  };
  useEffect(() => {
    cancelAnimationFrame(raf.current);
    setPlaying(false);
    setT(0);
    return () => cancelAnimationFrame(raf.current);
  }, [index]);

  // Metrônomo (♩ = 60).
  useEffect(() => {
    if (!metronomeOn) {
      if (isMetronomeRunning()) stopMetronome();
      return;
    }
    void startMetronome(GUIDED_BPM);
    return () => stopMetronome();
  }, [metronomeOn]);

  const lit = Math.round((t / CLIP_SECONDS) * WAVE.length);
  const mm = (s: number) => `0:${String(Math.floor(s)).padStart(2, '0')}`;

  return (
    <>
      <Page>
        {/* Título */}
        <section className="flex flex-col gap-6 pb-8 pt-10 md:flex-row md:items-end md:justify-between lg:pt-12">
          <div className="flex flex-col gap-3">
            <p className="eyebrow m-0">PRÁTICA GUIADA · ESCALA DE 8 NOTAS</p>
            <h1 className="wonk m-0 font-display text-[40px] font-normal leading-[1.1] tracking-[-0.02em] sm:text-[60px] sm:leading-[66px]">
              Do Dó grave ao Dó agudo
            </h1>
            <p className="m-0 max-w-[640px] text-[17px] leading-[26px] text-mute">
              Toque uma nota de cada vez: confira os pistos, ajuste o lábio e ouça o som de referência antes de tocar.
            </p>
          </div>
          <ol aria-label="Etapas" className="m-0 flex list-none flex-wrap gap-2 p-0">
            {GUIDED_SCALE.map((g, i) => (
              <li key={g.n}>
                <button
                  type="button"
                  aria-label={`Nota ${g.n}: ${g.label}`}
                  aria-current={i === index ? 'step' : undefined}
                  data-visited={visited.includes(i)}
                  onClick={() => setGuided(i)}
                  className={`flex h-10 w-10 items-center justify-center rounded-full text-[11px] font-semibold ${
                    i === index
                      ? 'border-[1.5px] border-black bg-black text-snow'
                      : visited.includes(i)
                        ? 'border-[3px] border-black bg-white text-black'
                        : 'border-[1.5px] border-black bg-white text-black'
                  }`}
                >
                  {g.band}
                </button>
              </li>
            ))}
          </ol>
        </section>

        {/* Área de prática */}
        <section className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 pb-12 lg:grid-cols-[minmax(0,1fr)_400px]">
          <div
            data-testid="card-guiada"
            data-index={index}
            className="flex flex-col gap-7 rounded-[20px] border-2 border-black bg-white p-5 sm:p-8"
          >
            <div className="flex items-center gap-4">
              <p className="m-0 whitespace-nowrap font-mono text-[12px] font-medium tracking-[0.06em]">
                NOTA {index + 1} / {GUIDED_SCALE.length}
              </p>
              <div className="h-[6px] min-w-0 flex-1 rounded-[3px] bg-black/10">
                <div
                  className="h-full rounded-[3px] bg-black"
                  style={{ width: `${((index + 1) / GUIDED_SCALE.length) * 100}%` }}
                />
              </div>
              <button
                type="button"
                aria-pressed={metronomeOn}
                aria-label={`Metrônomo ${GUIDED_BPM} batidas por minuto`}
                onClick={() => setMetronome(!metronomeOn)}
                className={`whitespace-nowrap rounded-full border-[1.5px] px-3 py-1 font-mono text-[14px] font-medium ${
                  metronomeOn ? 'border-black bg-black text-snow' : 'border-black/0 bg-transparent text-black'
                }`}
              >
                <span className="font-music text-[18px] leading-none">♩</span> = {GUIDED_BPM}
              </button>
            </div>

            {/* Nota: nome da banda em destaque + pauta */}
            <div className="flex flex-col items-start gap-6 md:flex-row md:items-center md:gap-8">
              <div className="flex shrink-0 flex-col gap-[6px] whitespace-nowrap">
                <span
                  className="wonk font-display text-[88px] font-normal leading-[88px] tracking-[-0.03em] sm:text-[120px] sm:leading-[120px]"
                  data-testid="guiada-nome"
                >
                  {note.band}
                </span>
                <span className="font-mono text-[13px] font-medium uppercase tracking-[0.06em]">
                  {note.fingering.length === 0 ? 'LIVRE' : fingeringPhrase(note.fingering).toUpperCase()} · LÁBIO{' '}
                  {lip.label.toUpperCase()}
                </span>
                <span className="text-[14px] text-mute" data-testid="guiada-soa">
                  <Acc>{`Na clave de fá soa ${formatSounding(note.sounding)}`}</Acc>
                </span>
              </div>
              <Staff note={note.staff} className="w-full min-w-0 md:max-w-[560px]" />
            </div>

            <div className="h-[1.5px] bg-black/15" />

            {/* Pistos e lábio */}
            <div className="flex flex-col gap-8 md:flex-row md:justify-between">
              <div className="flex flex-col gap-4">
                <p className="eyebrow m-0 text-[11px]">{pistonsHeading(note)}</p>
                <div className="flex gap-2 [--k:0.5] sm:gap-3 sm:[--k:0.8]" data-testid="guiada-pistos" data-fingering={note.fingering.join(',')}>
                  <ValveGroup pressed={note.fingering} />
                </div>
              </div>
              <div className="flex flex-col gap-[14px]">
                <p className="eyebrow m-0 text-[11px]">EMBOCADURA</p>
                <LipLevel level={note.lip} size="lg" />
                <p className="wonk m-0 font-display text-[30px] font-semibold leading-[34px]" data-testid="guiada-labio">
                  {lip.label}
                </p>
                <p className="m-0 max-w-[230px] text-[14px] leading-5 text-mute">{lip.description}</p>
                <Chip>{fast ? AIR_CHIP_FAST : AIR_CHIP_NORMAL}</Chip>
              </div>
            </div>

            {/* Som de referência */}
            <div className="flex items-center gap-4 rounded-[14px] border-[1.5px] border-black px-[18px] py-[14px]">
              <button
                type="button"
                aria-label={`Ouvir o ${note.band}`}
                onClick={playReference}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-black p-0"
              >
                {playing ? (
                  <span className="flex gap-[4px]" aria-hidden="true">
                    <span className="h-[14px] w-[4px] bg-white" />
                    <span className="h-[14px] w-[4px] bg-white" />
                  </span>
                ) : (
                  <svg width="14" height="16" viewBox="0 0 14 16" aria-hidden="true">
                    <path d="M1 1.5v13l12-6.5z" fill="#fff" />
                  </svg>
                )}
              </button>
              <div className="flex min-w-0 flex-1 flex-col gap-[2px] whitespace-nowrap sm:flex-none">
                <span className="text-[15px] font-semibold">Ouvir o {note.band}</span>
                <span className="truncate font-mono text-[11px] text-mute">{note.file} · VSCO 2 CE</span>
              </div>
              <div className="hidden min-w-0 flex-1 items-center gap-[3px] sm:flex" aria-hidden="true">
                {WAVE.map((h, i) => (
                  <span
                    key={i}
                    className={`block w-[3px] shrink-0 rounded-[1.5px] ${i < lit ? 'bg-black' : 'bg-black/25'}`}
                    style={{ height: h }}
                  />
                ))}
              </div>
              <span className="ml-auto shrink-0 whitespace-nowrap font-mono text-[12px]">
                {mm(t)} / {mm(CLIP_SECONDS)}
              </span>
            </div>

            {/* Ações */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-3">
                <Button variant="secondary" disabled={index === 0} onClick={() => setGuided(index - 1)}>
                  {'←  Anterior'}
                </Button>
                <Button variant="secondary" onClick={playReference}>
                  Repetir nota
                </Button>
              </div>
              <Button disabled={!nextNote} onClick={() => setGuided(index + 1)} data-testid="guiada-proxima">
                {nextNote ? `Próxima: ${nextNote.band}  →` : 'Fim da escala'}
              </Button>
            </div>
          </div>

          {/* Coluna lateral */}
          <aside className="flex flex-col gap-6">
            <section aria-label="Como tocar" className="flex flex-col gap-[18px] rounded-[20px] bg-black p-7 text-snow">
              <p className="m-0 font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-snow/60">
                COMO TOCAR O {note.label.toUpperCase()}
              </p>
              <ol className="m-0 flex list-none flex-col gap-[18px] p-0">
                {howTo(note).map((step, i) => (
                  <li key={i} className="flex gap-[14px]">
                    <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full border-[1.5px] border-snow font-mono text-[12px] font-medium">
                      {i + 1}
                    </span>
                    <span className="text-[15px] leading-[22px]">{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            <section aria-label="Sequência" className="flex flex-col gap-1 rounded-[20px] border-2 border-black px-6 pb-4 pt-6">
              <p className="eyebrow m-0 mb-1">SEQUÊNCIA</p>
              {GUIDED_SCALE.map((g, i) => (
                <button
                  key={g.n}
                  type="button"
                  aria-current={i === index ? 'true' : undefined}
                  onClick={() => setGuided(i)}
                  className={`flex items-center gap-3 rounded-[10px] px-3 py-[9px] text-left ${
                    i === index ? 'bg-black text-snow' : 'bg-transparent text-black'
                  }`}
                >
                  <span className={`font-mono text-[11px] ${i === index ? 'text-snow/70' : 'text-black/50'}`}>
                    {String(g.n).padStart(2, '0')}
                  </span>
                  <span className="wonk min-w-0 flex-1 font-display text-[16px] font-semibold">{g.label}</span>
                  <span className="font-mono text-[12px] font-medium">{fingeringLabel(g.fingering)}</span>
                </button>
              ))}
            </section>
          </aside>
        </section>

        {/* As 8 notas */}
        <SectionTitle
          eyebrow="AS 8 NOTAS"
          title="Pistos, lábio e som de cada nota"
          aside={
            <Legend>
              <span className="flex items-center gap-2">
                <Dot filled /> Pressionado
              </span>
              <span className="flex items-center gap-2">
                <Dot filled={false} /> Solto
              </span>
              <span className="flex items-center gap-2">
                <LipLevel level={3} /> Tensão do lábio
              </span>
            </Legend>
          }
        />
        <ul className="m-0 grid list-none grid-cols-2 gap-[14px] p-0 pb-14 md:grid-cols-4 xl:grid-cols-8">
          {GUIDED_SCALE.map((g, i) => {
            const current = i === index;
            return (
              <li key={g.n} className="flex">
                <article
                  onClick={() => setGuided(i)}
                  data-current={current}
                  className={`flex w-full min-w-0 cursor-pointer flex-col items-center gap-[10px] rounded-[14px] bg-white px-3 pb-4 pt-[14px] md:min-h-[464px] ${
                    current ? 'border-[3px] border-black' : 'border-[1.5px] border-black'
                  }`}
                >
                  <span
                    className={`rounded-full px-2 py-[3px] font-mono text-[10px] font-medium tracking-[0.04em] ${
                      current ? 'bg-black text-snow' : 'border-[1.5px] border-black/30 text-mute'
                    }`}
                  >
                    {current ? 'AGORA' : String(g.n).padStart(2, '0')}
                  </span>
                  <Staff note={g.staff} variant="card" className="w-full max-w-[134px]" />
                  <span className="wonk font-display text-[26px] font-semibold leading-[30px]">{g.band}</span>
                  <span className="font-mono text-[10px] text-mute">
                    <Acc>{`soa ${formatSounding(g.sounding)}`}</Acc>
                  </span>
                  <ValveDots fingering={g.fingering} />
                  <span className="text-[13px] font-semibold">{fingeringLabel(g.fingering)}</span>
                  <LipLevel level={g.lip} />
                  <span className="text-center text-[12px] leading-[17px] text-mute">{g.instruction}</span>
                  {g.fastAir && (
                    <span className="rounded-full bg-black px-2 py-[3px] font-mono text-[9px] font-medium tracking-[0.04em] text-snow">
                      AR RÁPIDO
                    </span>
                  )}
                  <span className="flex-1" />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      play(g.sounding);
                    }}
                    aria-label={`Ouvir ${g.label}, ${g.sounding}`}
                    className="flex w-full items-center justify-center gap-[6px] whitespace-nowrap rounded-full border-[1.5px] border-black bg-white px-3 py-[6px] text-[12px] font-medium"
                  >
                    <span className="font-music text-[16px] leading-[18px]">♪</span> Ouvir
                    <span className="font-mono text-[10px] text-mute">{g.sounding}</span>
                  </button>
                </article>
              </li>
            );
          })}
        </ul>
      </Page>
      <Footer version="TUBA·LAB — v0.1">
        Sons de referência: VSCO 2 Community Edition — tuba (CC0, domínio público).
      </Footer>
    </>
  );
}
