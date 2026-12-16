import { VALVES } from '../domain/music/fingering';
import type { Fingering, Valve } from '../domain/music/notes';
import { Piston } from './Piston';

/** Os três pistos em fila; o contêiner (espaçamento, escala) fica com quem usa. */
export function ValveGroup({
  pressed,
  onToggle,
  label,
}: {
  pressed: Fingering;
  onToggle?: (v: Valve) => void;
  label?: (v: Valve) => string;
}) {
  return (
    <>
      {VALVES.map((v) => (
        <Piston
          key={v}
          n={v}
          pressed={pressed.includes(v)}
          onToggle={onToggle}
          label={label?.(v)}
        />
      ))}
    </>
  );
}
