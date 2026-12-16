import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { POINTS_PER_HIT, READING_BPM, READING_SESSION_LENGTH, formatSounding, type Valve } from '../domain/music/notes';
import type { PracticeMode } from '../db/db';
import { Footer, Page } from '../components/Chrome';
import { KeyEditor } from '../components/KeyEditor';
import { NoteMap } from '../components/NoteMap';
import { ValveGroup } from '../ui/ValveGroup';
import { Staff } from '../ui/Staff';
import { Acc, Button, PistonSmall } from '../ui';
import { fingeringLabel, VALVES } from '../domain/music/fingering';
import { isMetronomeRunning, playNote, startMetronome, stopMetronome } from '../lib/audio';
import { actionOf } from '../lib/keys';
import { staffPlace } from '../domain/music/staff';
import { currentNote, useSession } from '../store/session';

const MODES: { id: PracticeMode; label: string }[] = [
  { id: 'leitura', label: 'Leitura' },
  { id: 'dedilhado', label: 'Dedilhado' },
  { id: 'ouvido', label: 'Ouvido' },
];

const COPY: Record<PracticeMode, { eyebrow: string; title: string; text: string; instruction: string }> = {
  leitura: {
    eyebrow: 'SESSÃO DE PRÁTICA · LEITURA DE NOTAS',
    title: 'Qual nota é esta?',
    text: 'Leia a nota na pauta em clave de fá e pressione os pistos da sua tuba em Si♭ para tocá-la.',
    instruction: 'Pressione os pistos para tocar esta nota',
  },
  dedilhado: {
    eyebrow: 'SESSÃO DE PRÁTICA · DEDILHADO',
    title: 'Qual é o dedilhado?',
    text: 'Veja o nome da nota como a banda a chama e pressione os pistos que a tocam.',
    instruction: 'Pressione os pistos desta nota',
  },
  ouvido: {
    eyebrow: 'SESSÃO DE PRÁTICA · OUVIDO',
    title: 'Que nota você ouviu?',
    text: 'Ouça a nota de referência e responda com os pistos. Toque em “Ouvir nota” quantas vezes quiser.',
    instruction: 'Pressione os pistos da nota que você ouviu',
  },
};

function formatTime(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

function useElapsed(startedAt: number, finishedAt: number | null): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (finishedAt !== null) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [finishedAt]);
  return (finishedAt ?? now) - startedAt;
}

const play = (sounding: string) => void playNote(sounding).catch(() => undefined);

export default function Practice() {
  const s = useSession();
  const navigate = useNavigate();
  const { mode, status, pressed, index, queue, correct, answered, streak, startedAt, finishedAt, metronomeOn } = s;
  const note = currentNote(s);
  const copy = COPY[mode];
  const elapsed = useElapsed(startedAt, finishedAt);
  const revealed = status === 'right' || status === 'wrong';
  const accuracy = answered === 0 ? 0 : Math.round((correct / answered) * 100);
  const sounding = formatSounding(note.sounding);

  // Teclado: atalhos editáveis em lib/keys; Esc também limpa.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      const action = actionOf(e.key);
      if (action === 'v1' || action === 'v2' || action === 'v3') {
        s.toggleValve(Number(action[1]) as Valve);
      } else if (action === 'confirm') {
        // Enter/Espaço num botão ou link focado já o acionam
        if ((t?.tagName === 'BUTTON' || t?.tagName === 'A') && (e.key === 'Enter' || e.key === ' ')) return;
        e.preventDefault();
        if (useSession.getState().status === 'answering') s.confirm();
        else s.next();
      } else if (action === 'clear' || e.key === 'Escape') {
        s.clear();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [s]);

  // Modo ouvido: toca a nota ao aparecer cada pergunta.
  useEffect(() => {
    if (mode === 'ouvido' && status === 'answering') play(note.sounding);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, index, status === 'answering']);

  // Metrônomo ligado/desligado pelo ♩ = 72.
  useEffect(() => {
    if (!metronomeOn) {
      if (isMetronomeRunning()) stopMetronome();
      return;
    }
    void startMetronome(READING_BPM);
    return () => stopMetronome();
  }, [metronomeOn]);

  const onConfirm = () => {
    s.confirm();
    play(note.sounding);
  };

  if (status === 'done') {
    return (
      <>
        <Page>
          <section className="py-16">
            <p className="eyebrow m-0">SESSÃO CONCLUÍDA</p>
            <h1 className="wonk m-0 mt-3 font-display text-[40px] font-normal leading-[1.1] tracking-[-0.02em] sm:text-[60px]">
              {correct} de {answered} notas
            </h1>
            <p className="mt-4 max-w-[620px] text-[17px] leading-[26px] text-mute">
              Precisão de {accuracy}% em {formatTime(elapsed)}. Seu progresso foi salvo neste aparelho.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button onClick={() => s.startSession()}>Nova sessão  →</Button>
              <Button variant="secondary" onClick={() => navigate('/progresso')}>
                Ver progresso
              </Button>
            </div>
          </section>
          <NoteMap />
        </Page>
        <Footer version="TUBA·LAB — v0.1">Dica: toque cada nota como nota longa (4 tempos) e respire a cada compasso.</Footer>
      </>
    );
  }

  return (
    <>
      <Page>
        {/* Título da sessão */}
        <section className="flex flex-col gap-6 pb-8 pt-10 md:flex-row md:items-end md:justify-between lg:pt-12">
          <div className="flex flex-col gap-3">
            <p className="eyebrow m-0">{copy.eyebrow}</p>
            <h1 className="wonk m-0 font-display text-[40px] font-normal leading-[1.1] tracking-[-0.02em] sm:text-[60px] sm:leading-[66px]">
              {copy.title}
            </h1>
            <p className="m-0 max-w-[620px] text-[17px] leading-[25px] text-mute">
              <Acc>{copy.text}</Acc>
            </p>
          </div>
          <div role="tablist" aria-label="Modo de prática" className="flex w-fit gap-1 rounded-full border-[1.5px] border-black p-1">
            {MODES.map((m) => (
              <button
                key={m.id}
                role="tab"
                type="button"
                aria-selected={m.id === mode}
                onClick={() => s.startSession(m.id)}
                className={`rounded-full px-[18px] py-[10px] text-[14px] font-medium sm:px-[22px] ${
                  m.id === mode ? 'bg-black text-snow' : 'bg-transparent text-black'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </section>

        {/* Área de prática */}
        <section className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 pb-14 lg:grid-cols-[minmax(0,1fr)_400px]">
          <div
            data-testid="card-pratica"
            data-fingering={note.fingering.join(',')}
            data-sounding={note.sounding}
            className="flex flex-col gap-7 rounded-[20px] border-2 border-black bg-white p-5 sm:p-8"
          >
            {/* Progresso */}
            <div className="flex items-center gap-4">
              <p className="m-0 whitespace-nowrap font-mono text-[12px] font-medium tracking-[0.06em]">
                NOTA {String(index + 1).padStart(2, '0')} / {READING_SESSION_LENGTH}
              </p>
              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={queue.length}
                aria-valuenow={index + (revealed ? 1 : 0)}
                className="h-[6px] min-w-0 flex-1 rounded-[3px] bg-black/10"
              >
                <div
                  className="h-full rounded-[3px] bg-black"
                  style={{ width: `${((index + (revealed ? 1 : 0)) / queue.length) * 100}%` }}
                />
              </div>
              <button
                type="button"
                aria-pressed={metronomeOn}
                aria-label={`Metrônomo ${READING_BPM} batidas por minuto`}
                onClick={() => s.setMetronome(!metronomeOn)}
                className={`whitespace-nowrap rounded-full border-[1.5px] px-3 py-1 font-mono text-[14px] font-medium ${
                  metronomeOn ? 'border-black bg-black text-snow' : 'border-black/0 bg-transparent text-black'
                }`}
              >
                <span className="font-music text-[19px] leading-none">♩</span> = {READING_BPM}
              </button>
            </div>

            {/* Pergunta */}
            {mode === 'leitura' && <Staff note={note.sounding} className="mx-auto w-full max-w-[856px]" />}
            {mode === 'dedilhado' && (
              <div className="flex flex-col items-center gap-2 py-6 text-center">
                <span className="wonk font-display text-[96px] leading-[96px] tracking-[-0.03em] sm:text-[120px] sm:leading-[120px]">
                  {note.band}
                </span>
              </div>
            )}
            {mode === 'ouvido' && (
              <div className="flex flex-col items-center gap-4 py-8 text-center">
                <Button variant="secondary" onClick={() => play(note.sounding)} aria-label="Ouvir a nota de novo">
                  <span className="font-music text-[22px] leading-5">♪</span>
                  {'  Ouvir de novo'}
                </Button>
                <span className="font-mono text-[12px] tracking-[0.06em] text-mute">SOM DE REFERÊNCIA · TUBA</span>
              </div>
            )}

            {/* Pistos de resposta */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="m-0 text-[16px] font-semibold">{copy.instruction}</p>
              <p className="m-0 font-mono text-[11px] tracking-[0.04em] text-mute">
                TOQUE PARA ABAIXAR · TOQUE DE NOVO PARA SOLTAR
              </p>
            </div>
            <div className="flex items-end justify-center gap-3 pt-2 [--k:0.55] sm:gap-12 sm:[--k:1]">
              <ValveGroup
                pressed={pressed}
                onToggle={s.toggleValve}
                label={(v) => `${v}º PISTO`}
              />
            </div>

            <KeyEditor />

            {/* Feedback */}
            {revealed && (
              <div
                role="status"
                aria-live="polite"
                data-testid="feedback"
                data-result={status}
                className={`flex flex-col gap-2 rounded-xl px-5 py-4 sm:flex-row sm:items-center sm:justify-between ${
                  status === 'right' ? 'bg-black text-snow' : 'border-2 border-black bg-white text-black'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className={`flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full text-[14px] font-semibold ${
                      status === 'right' ? 'bg-white text-black' : 'bg-black text-snow'
                    }`}
                  >
                    {status === 'right' ? '✓' : '✕'}
                  </span>
                  <p className="m-0 text-[15px] font-medium">
                    {status === 'right' ? 'Correto! ' : 'Quase! '}
                    {note.fingering.length === 0 ? 'Livre' : `Pistos ${fingeringLabel(note.fingering)}`}
                    <Acc>{` — ${note.band} (soa ${sounding})`}</Acc>
                  </p>
                </div>
                <p className="m-0 font-mono text-[12px] tracking-[0.06em]">
                  +{status === 'right' ? POINTS_PER_HIT : 0} PTS
                </p>
              </div>
            )}

            {/* Ações */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-3">
                <Button variant="secondary" onClick={() => play(note.sounding)}>
                  <span className="font-music text-[20px] leading-5">♪</span>
                  {'  Ouvir nota'}
                </Button>
                <Button variant="secondary" onClick={s.clear} disabled={status !== 'answering'}>
                  Limpar
                </Button>
              </div>
              {status === 'answering' ? (
                <Button onClick={onConfirm}>{'Confirmar  →'}</Button>
              ) : (
                <Button onClick={s.next} data-testid="proxima">
                  {index + 1 >= queue.length ? 'Ver resultado  →' : 'Próxima  →'}
                </Button>
              )}
            </div>
          </div>

          {/* Coluna lateral */}
          <aside className="flex flex-col gap-6">
            <section aria-label="Dedilhado correto" className="flex flex-col gap-5 rounded-[20px] bg-black p-7 text-snow">
              <p className="m-0 font-mono text-[12px] font-medium uppercase leading-[17px] tracking-[0.08em] text-snow/60">
                RESPOSTA · DEDILHADO CORRETO
              </p>
              <div className="flex items-end gap-3">
                <span className="wonk font-display text-[72px] leading-[72px]" data-testid="resposta-nome">
                  {revealed ? note.band : '?'}
                </span>
                <span className="font-mono text-[13px] text-snow/70">
                  <Acc>{revealed ? `${note.sounding} · soa ${sounding}` : 'responda para ver'}</Acc>
                </span>
              </div>
              <div className="flex gap-[14px]">
                {VALVES.map((v) => (
                  <PistonSmall key={v} n={v} pressed={revealed && note.fingering.includes(v)} />
                ))}
              </div>
              <div className="flex flex-col gap-[6px]">
                <p className="m-0 text-[18px] font-semibold">
                  {revealed ? (note.fingering.length === 0 ? 'Livre' : `Pistos ${fingeringLabel(note.fingering)}`) : '—'}
                </p>
              </div>
            </section>

            <section aria-label="Transposição" className="flex flex-col gap-[18px] rounded-[20px] border-2 border-black p-7">
              <p className="eyebrow m-0">CLAVE DE FÁ · SOM REAL</p>
              <div className="flex items-center justify-between">
                <div className="flex flex-col gap-1">
                  <span className="font-mono text-[11px] tracking-[0.06em] text-mute">NA PAUTA</span>
                  <span className="wonk font-display text-[36px] font-semibold leading-[42px]">
                    <Acc>{sounding}</Acc>
                  </span>
                  <span className="text-[13px] text-mute">{staffPlace(note.sounding)}</span>
                </div>
                <span className="text-[28px]" aria-hidden="true">
                  =
                </span>
                <div className="flex flex-col gap-1">
                  <span className="font-mono text-[11px] tracking-[0.06em] text-mute">NA BANDA</span>
                  <span className="wonk font-display text-[36px] font-semibold leading-[42px]">
                    {mode === 'leitura' || revealed ? note.band : '?'}
                  </span>
                  <span className="text-[13px] text-mute">nome transposto</span>
                </div>
              </div>
              <p className="m-0 text-[14px] leading-5 text-mute">
                Na clave de fá a tuba em Si<span className="font-music text-[22px] leading-none">♭</span> lê em som real:
                a nota escrita é a que soa. Na banda, a mesma nota ganha outro nome (transposto). Os dois pontos da clave
                marcam a linha do Fá3.
              </p>
            </section>

            <section aria-label="Esta sessão" className="flex flex-col gap-5 rounded-[20px] border-2 border-black p-7">
              <p className="eyebrow m-0">ESTA SESSÃO</p>
              <dl className="m-0 grid grid-cols-2 gap-x-4 gap-y-5">
                <Stat label="ACERTOS" value={`${correct}/${answered}`} />
                <Stat label="SEQUÊNCIA" value={String(streak)} />
                <Stat label="PRECISÃO" value={`${accuracy}%`} />
                <Stat label="TEMPO" value={formatTime(elapsed)} />
              </dl>
            </section>
          </aside>
        </section>

        <NoteMap activeSounding={note.sounding} />
      </Page>
      <Footer version="TUBA·LAB — v0.1">
        Dica: toque cada nota como nota longa (4 tempos), respire a cada compasso e mantenha o ar constante.
      </Footer>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-[2px]">
      <dd className="wonk m-0 font-display text-[38px] font-normal leading-[44px]">{value}</dd>
      <dt className="font-mono text-[11px] tracking-[0.06em] text-mute">{label}</dt>
    </div>
  );
}
