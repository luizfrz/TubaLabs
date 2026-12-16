import type { ButtonHTMLAttributes, CSSProperties } from 'react';
import type { Fingering, LipLevel as Lip, Valve } from '../domain/music/notes';

// ---------------------------------------------------------------------------
// Botão (Primário / Secundário)
// ---------------------------------------------------------------------------

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary';
};

export function Button({ variant = 'primary', className = '', type = 'button', ...rest }: ButtonProps) {
  const look =
    variant === 'primary'
      ? 'bg-black text-snow border-1.5 border-black'
      : 'bg-white text-black border-1.5 border-black';
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center whitespace-pre rounded-full px-6 py-[14px] font-sans text-[15px] font-semibold leading-5 transition-opacity disabled:cursor-not-allowed disabled:opacity-35 ${look} ${className}`}
      {...rest}
    />
  );
}

// ---------------------------------------------------------------------------
// Chip (selo em pílula)
// ---------------------------------------------------------------------------

export function Chip({ children }: { children: string }) {
  return (
    <span className="w-fit rounded-full border-[1.5px] border-black px-3 py-[6px] font-mono text-[11px] font-medium tracking-[0.04em]">
      {children}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Nível de lábio (1–5)
// ---------------------------------------------------------------------------

const LIP_HEIGHTS = { sm: [10, 14, 18, 22, 26], lg: [20, 28, 36, 44, 52] } as const;

export function LipLevel({ level, size = 'sm', className = '' }: { level: Lip; size?: 'sm' | 'lg'; className?: string }) {
  const heights = LIP_HEIGHTS[size];
  const w = size === 'sm' ? 10 : 20;
  const gap = size === 'sm' ? 4 : 8;
  return (
    <div
      role="img"
      aria-label={`Tensão do lábio: nível ${level} de 5`}
      className={`flex items-end ${className}`}
      style={{ gap }}
    >
      {heights.map((h, i) => {
        const filled = i === 0 || i < level;
        return (
          <div
            key={i}
            data-filled={filled}
            className={`rounded-[2px] ${filled ? 'bg-black' : size === 'sm' ? 'border-[1.5px] border-black' : 'border-[3px] border-black'}`}
            style={{ width: w, height: h, borderRadius: size === 'sm' ? 2 : 4 }}
          />
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Pontinhos de dedilhado (3 círculos de 12px) — usado nos mapas
// ---------------------------------------------------------------------------

export function ValveDots({ fingering, invert = false }: { fingering: Fingering; invert?: boolean }) {
  const ink = invert ? '#fff' : 'rgb(var(--ink))';
  return (
    <div className="flex gap-[5px]" aria-hidden="true">
      {([1, 2, 3] as Valve[]).map((v) => {
        const on = fingering.includes(v);
        return (
          <span
            key={v}
            className="block h-3 w-3 rounded-full"
            style={{ background: on ? ink : 'transparent', border: `1.5px solid ${ink}` }}
          />
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Pisto pequeno (Claro / Escuro, Solto / Pressionado)
// ---------------------------------------------------------------------------

export function PistonSmall({
  n,
  pressed,
  theme = 'escuro',
}: {
  n: Valve;
  pressed: boolean;
  theme?: 'claro' | 'escuro';
}) {
  const dark = theme === 'escuro';
  const cls = pressed
    ? dark
      ? 'bg-white text-black'
      : 'bg-black text-snow'
    : dark
      ? 'border-2 border-snow text-snow'
      : 'border-2 border-black text-black';
  return (
    <span
      data-pressed={pressed}
      className={`flex h-12 w-12 items-center justify-center rounded-full font-mono text-[16px] font-medium ${cls}`}
    >
      {n}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Acidentes: ♭ e ♯ na fonte Noto Music (as outras fontes não os desenham bem)
// ---------------------------------------------------------------------------

export function Acc({ children }: { children: string }) {
  const parts = children.split(/([♭♯])/);
  return (
    <>
      {parts.map((p, i) =>
        p === '♭' || p === '♯' ? (
          <span key={i} className="font-music text-[1.45em] font-normal leading-[0]">
            {p}
          </span>
        ) : (
          p
        ),
      )}
    </>
  );
}

// ---------------------------------------------------------------------------
// Utilitário de escala: dimensões em px multiplicadas por --k
// ---------------------------------------------------------------------------

export const k = (px: number): string => `calc(var(--k, 1) * ${px}px)`;
export const kStyle = (props: Record<string, number>): CSSProperties =>
  Object.fromEntries(Object.entries(props).map(([key, v]) => [key, k(v)]));
