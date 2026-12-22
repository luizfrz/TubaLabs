import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Footer, Page } from '../components/Chrome';
import { EMBOUCHURE_STEPS, MOUTH_SHAPES, outsideCue, type MouthShape } from '../domain/music/embouchure';
import { fingeringLabel } from '../domain/music/fingering';
import { GUIDED_SCALE, HOLD_TEXT, formatSounding } from '../domain/music/notes';
import { playNote } from '../lib/audio';
import { useSession } from '../store/session';
import { Acc, Button, LipLevel } from '../ui';

export default function Embouchure() {
  const [step, setStep] = useState(1);
  // começa na nota escolhida na escala guiada
  const [index, setIndex] = useState(() => useSession.getState().guidedIndex);
  const current = EMBOUCHURE_STEPS[step]!;
  const note = GUIDED_SCALE[index]!;
  const shape = MOUTH_SHAPES[index]!;

  return (
    <>
      <Page>
        <section className="flex flex-col gap-3 pb-6 pt-10 lg:pt-12">
          <p className="eyebrow m-0">EMBOCADURA · MONTE A BOCA</p>
          <h1 className="wonk m-0 font-display text-[32px] font-normal leading-[1.2] tracking-[-0.01em] sm:text-[40px]">
            Monte a boca no espelho
          </h1>
          <p className="m-0 max-w-[640px] text-[17px] leading-[25px] text-mute">
            Centralize os lábios na linha tracejada e siga um passo de cada vez.
          </p>
        </section>

        <section className="flex flex-col gap-5 rounded-[20px] border-2 border-black p-4 sm:p-6">
          <Mirror />

          <ol className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-4">
            {EMBOUCHURE_STEPS.map((s, i) => (
              <li key={s.title} className="flex">
                <button
                  type="button"
                  aria-current={i === step ? 'step' : undefined}
                  onClick={() => setStep(i)}
                  className={`w-full rounded-full border-[1.5px] border-black bg-white px-3 py-3 text-[14px] text-black ${
                    i === step ? 'font-semibold outline outline-2 outline-black' : 'font-medium'
                  }`}
                >
                  {'avoid' in s ? '✕ ' : `${i + 1}. `}
                  {s.title}
                </button>
              </li>
            ))}
          </ol>
          <p role="status" className="m-0 text-[18px] leading-[26px]">
            {current.text}
          </p>
        </section>

        <section className="mb-14 mt-6 flex flex-col gap-6 rounded-[20px] border-2 border-black p-4 sm:p-6">
          <p className="eyebrow m-0">AGORA COM CADA NOTA</p>
          <div className="grid grid-cols-4 gap-y-3 border-b-2 border-black/15 sm:grid-cols-8">
            {GUIDED_SCALE.map((g, i) => (
              <button
                key={g.n}
                type="button"
                aria-label={`Nota ${g.n}: ${g.label}`}
                aria-pressed={i === index}
                onClick={() => setIndex(i)}
                className={`-mb-[3px] flex min-w-0 flex-col items-center gap-1 border-b-4 bg-transparent px-0 pb-3 text-black ${
                  i === index ? 'border-black' : 'border-black/0'
                }`}
              >
                <span className="wonk font-display text-[18px] font-semibold sm:text-[20px]">{g.band}</span>
                <span className="whitespace-nowrap font-mono text-[10px] text-mute">{fingeringLabel(g.fingering)}</span>
              </button>
            ))}
          </div>

          <div data-testid="boca-nota" className="grid gap-8 md:grid-cols-3">
            <div className="flex flex-col items-start gap-3">
              <p className="m-0 flex flex-wrap items-end gap-3">
                <span className="wonk font-display text-[48px] leading-[52px]">{note.label}</span>
                <span className="font-mono text-[12px] text-mute">
                  <Acc>{`soa ${formatSounding(note.sounding)}`}</Acc>
                </span>
              </p>
              <p className="m-0 text-[16px] font-semibold">Professor: {note.instruction}</p>
              <Button onClick={() => void playNote(note.sounding).catch(() => undefined)}>♪ Ouvir e imitar</Button>
              <p className="m-0 text-[14px] text-mute">{HOLD_TEXT}</p>
            </div>

            <div className="flex flex-col items-start gap-3">
              <p className="eyebrow m-0 text-[11px]">POR FORA (O QUE VOCÊ VÊ)</p>
              <p className="m-0 text-[16px] leading-6">{outsideCue(note.lip)}</p>
              <LipLevel level={note.lip} />
            </div>

            <div className="flex flex-col items-start gap-3">
              <p className="eyebrow m-0 text-[11px]">POR DENTRO DO BOCAL</p>
              <Aperture shape={shape} />
              <p className="m-0 text-[14px] leading-5 text-mute">
                Abertura entre os lábios (desenho ampliado). O tracejado é a do Dó grave.
              </p>
              <div className="flex w-full flex-col gap-2">
                <p className="eyebrow m-0 text-[11px]">VELOCIDADE DO AR</p>
                <div
                  role="meter"
                  aria-label="Velocidade do ar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(shape.air * 100)}
                  className="h-[10px] overflow-hidden rounded-[5px] bg-black/10"
                >
                  <div className="h-full bg-black" style={{ width: `${shape.air * 100}%` }} />
                </div>
              </div>
            </div>
          </div>
        </section>
      </Page>
      <Footer version="TUBA·LAB — v0.1">A imagem da câmera fica só neste aparelho: nada é gravado nem enviado.</Footer>
    </>
  );
}

/** Moldura 4:3 com uma linha-guia para centralizar a boca. */
function Frame({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <figure className="relative m-0 aspect-[4/3] overflow-hidden rounded-[14px] bg-black/10">
      {children}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[43%] h-[20%] w-[40%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border-2 border-dashed border-snow outline outline-1 outline-black/40"
      />
      <figcaption className="absolute left-2 top-2 rounded-full bg-[#000] px-3 py-1 font-mono text-[10px] font-medium tracking-[0.04em] text-snow">
        {caption}
      </figcaption>
    </figure>
  );
}
/** A câmera do aluno, espelhada. Só abre a pedido e desliga ao sair da tela. */
function Mirror() {
  const video = useRef<HTMLVideoElement>(null);
  const mounted = useRef(true);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [opening, setOpening] = useState(false);
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState(1.6);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (video.current) video.current.srcObject = stream;
    return () => stream?.getTracks().forEach((t) => t.stop());
  }, [stream]);

  const start = async () => {
    setOpening(true);
    setFailed(false);
    try {
      const media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      // saiu da tela enquanto o navegador pedia permissão: não deixar a câmera ligada
      if (!mounted.current) return media.getTracks().forEach((t) => t.stop());
      setStream(media);
    } catch {
      setFailed(true);
    }
    setOpening(false);
  };

  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col gap-3">
      <Frame caption="VOCÊ · ESPELHO">
        <video
          ref={video}
          autoPlay
          playsInline
          muted
          aria-label="Sua câmera, espelhada"
          className={`h-full w-full object-cover ${stream ? '' : 'invisible'}`}
          style={{ transform: `scale(${-zoom}, ${zoom})`, transformOrigin: '50% 43%' }}
        />
        {!stream && (
          <div className="absolute inset-0 flex flex-col items-center justify-end gap-3 p-4 text-center">
            {failed && (
              <p role="alert" className="m-0 text-[14px] text-black">
                Não abriu a câmera. Libere a permissão no navegador (o endereço precisa ser https ou localhost).
              </p>
            )}
            <Button onClick={() => void start()} disabled={opening}>
              Ligar espelho
            </Button>
          </div>
        )}
      </Frame>
      {stream && (
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex flex-1 items-center gap-3 text-[14px]">
            Aproximar
            <input
              type="range"
              min="1"
              max="3"
              step="0.1"
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="min-w-0 flex-1 accent-current"
            />
          </label>
          <Button variant="secondary" onClick={() => setStream(null)}>
            Desligar
          </Button>
        </div>
      )}
    </div>
  );
}

function Aperture({ shape }: { shape: MouthShape }) {
  const widest = MOUTH_SHAPES[0]!;
  return (
    <svg
      viewBox="0 0 120 120"
      width="132"
      height="132"
      role="img"
      aria-label={`Abertura dos lábios: ${Math.round((shape.width / widest.width) * 100)}% da largura do Dó grave`}
      className="text-black"
    >
      <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="6" />
      <path d="M11 60H109" stroke="currentColor" strokeOpacity="0.3" />
      <ellipse
        cx="60"
        cy="60"
        rx={widest.width / 4}
        ry={widest.height / 2.4}
        fill="none"
        stroke="currentColor"
        strokeDasharray="3 3"
      />
      <ellipse data-testid="abertura" cx="60" cy="60" rx={shape.width / 4} ry={shape.height / 2.4} fill="currentColor" />
    </svg>
  );
}
