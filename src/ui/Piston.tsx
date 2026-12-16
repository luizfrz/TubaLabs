import type { Valve } from '../domain/music/notes';
import { kStyle } from './index';

interface PistonProps {
  n: Valve;
  pressed: boolean;
  /** Se informado, o pisto vira um botão clicável. */
  onToggle?: (n: Valve) => void;
  label?: string;
}

/**
 * Pisto de resposta (Solto / Pressionado) do protótipo. As medidas usam `--k`
 * para encolher no celular sem perder a proporção.
 */
export function Piston({ n, pressed, onToggle, label }: PistonProps) {
  const body = (
    <span
      className="flex flex-col items-center"
      style={{ ...kStyle({ width: 120, height: 176, paddingTop: pressed ? 28 : 0 }) }}
    >
      <span
        className={`flex shrink-0 items-center justify-center rounded-full border-black font-display font-semibold wonk ${
          pressed ? 'bg-black text-snow' : 'bg-white text-black'
        }`}
        style={{
          ...kStyle({ width: 96, height: 96, fontSize: 36, borderWidth: 2.5 }),
          borderStyle: 'solid',
          boxShadow: pressed ? 'none' : `0 calc(var(--k, 1) * 6px) 0 0 rgb(var(--ink))`,
          transition: 'box-shadow 80ms',
        }}
      >
        {n}
      </span>
      <span className="shrink-0 bg-black" style={kStyle({ width: 26, height: pressed ? 42 : 70 })} />
      <span className="shrink-0 bg-black" style={{ ...kStyle({ width: 72, height: 10 }), borderRadius: 5 }} />
    </span>
  );

  const caption = label ? (
    <span
      className={`text-center font-mono text-[11px] font-medium uppercase tracking-[0.06em] max-sm:max-w-[calc(var(--k,1)*120px)] text-black`}
    >
      {label}
    </span>
  ) : null;

  if (!onToggle) {
    return (
      <div className="flex flex-col items-center gap-3" data-valve={n} data-pressed={pressed}>
        {body}
        {caption}
      </div>
    );
  }
  return (
    <button
      type="button"
      aria-pressed={pressed}
      aria-label={`${n}º pisto`}
      data-valve={n}
      data-pressed={pressed}
      onClick={() => onToggle(n)}
      className="flex touch-manipulation select-none flex-col items-center gap-3 bg-transparent p-0"
    >
      {body}
      {caption}
    </button>
  );
}
