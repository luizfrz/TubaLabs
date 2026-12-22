import type { Fingering, Valve } from '@/domain/music/notes';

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
