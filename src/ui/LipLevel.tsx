import type { LipLevel as Lip } from '@/domain/music/notes';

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
