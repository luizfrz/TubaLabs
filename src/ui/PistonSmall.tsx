import type { Valve } from '@/domain/music/notes';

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
