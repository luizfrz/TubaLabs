import { useEffect, useRef } from 'react';
import { Accidental, Barline, Dot, Formatter, Renderer, Stave, StaveNote, Voice } from 'vexflow';
import { formatSounding } from '../domain/music/notes';

interface StaffProps {
  /** Som real, notação científica (ex.: "Bb1"). */
  note: string;
  /** "wide" = pauta completa; "card" = pauta curta dos cartões do mapa. */
  variant?: 'wide' | 'card';
  /** Branco sobre preto (cartão ativo). */
  invert?: boolean;
  /** Duração em tempos: semínima, mínima, mínima pontuada, semibreve. */
  beats?: 1 | 2 | 3 | 4;
  className?: string;
}

const SIZES = {
  // Altura: 1ª linha em y=14, pauta de 40 e até 4 linhas suplementares (Fá1) + cabeça da nota.
  wide: { w: 520, h: 108, noteShift: 0.4 },
  card: { w: 100, h: 108, noteShift: 0.12 },
} as const;

/** 'Bb1' → { key: 'bb/1', accidental: 'b' } */
function toVex(note: string): { key: string; accidental: string | null } {
  const m = /^([A-G])([b#]?)(-?\d+)$/.exec(note);
  if (!m) throw new Error(`Nota inválida: ${note}`);
  return { key: `${m[1]!.toLowerCase()}${m[2]}/${m[3]}`, accidental: m[2] || null };
}

export function Staff({ note, variant = 'wide', invert = false, beats = 1, className = '' }: StaffProps) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    el.innerHTML = '';
    const { w, h, noteShift } = SIZES[variant];

    const renderer = new Renderer(el, Renderer.Backends.SVG);
    renderer.resize(w, h);
    const ctx = renderer.getContext();

    // space_above_staff_ln: 0 → a 1ª linha fica exatamente em y (o padrão reserva 4 linhas acima).
    const stave = new Stave(4, 14, w - 8, { space_above_staff_ln: 0, space_below_staff_ln: 0 });
    stave.addClef('bass');
    stave.setEndBarType(Barline.type.END);
    stave.setContext(ctx).draw();

    const { key, accidental } = toVex(note);
    const vexNote = new StaveNote({ clef: 'bass', keys: [key], duration: (['q', 'h', 'hd', 'w'] as const)[beats - 1]! });
    if (beats === 3) Dot.buildAndAttach([vexNote], { all: true });
    if (accidental) vexNote.addModifier(new Accidental(accidental), 0);
    vexNote.setStave(stave);

    const voice = new Voice({ num_beats: beats, beat_value: 4 }).addTickables([vexNote]);
    const free = stave.getNoteEndX() - stave.getNoteStartX();
    // Empurra o início da área de notas para a nota (e o acidente) não colarem na clave.
    stave.setNoteStartX(stave.getNoteStartX() + free * noteShift);
    new Formatter().joinVoices([voice]).format([voice], 30);
    voice.draw(ctx, stave);

    const svg = el.querySelector('svg');
    if (svg) {
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      svg.setAttribute('width', '100%');
      svg.setAttribute('height', '100%');
      // O VexFlow fixa width/height em px via style; sobrescreve para a pauta escalar.
      svg.style.width = '100%';
      svg.style.height = '100%';
      svg.style.display = 'block';
      svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      svg.setAttribute('aria-hidden', 'true');
    }
  }, [note, variant, beats]);

  const { w, h } = SIZES[variant];
  return (
    <div
      ref={host}
      role="img"
      aria-label={`${formatSounding(note)} na clave de fá`}
      data-note={note}
      className={`staff ${className}`}
      style={{ aspectRatio: `${w} / ${h}`, filter: invert ? 'invert(1)' : undefined }}
    />
  );
}
