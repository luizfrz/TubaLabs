import type { CSSProperties } from 'react';
import lowerLip from '../assets/boca/labio-inferior.svg';
import upperLip from '../assets/boca/labio-superior.svg';
import face from '../assets/boca/rosto.svg';
import type { MouthShape } from '../domain/music/embouchure';
import type { LipLevel } from '../domain/music/notes';

const CORNER = [1.5, 2.5, 3.5, 4.5, 6] as const;

export function Mouth({
  shape,
  lip,
  speed,
  buzzing,
  running,
  label,
}: {
  shape: MouthShape;
  lip: LipLevel;
  speed: number;
  buzzing: boolean;
  running: boolean;
  label: string;
}) {
  const vars = {
    '--t': `${0.3 / speed}s`,
    '--buzz': `${1.2 / shape.cycles / speed}s`,
    '--amp': `${shape.amplitude}px`,
    '--open': 1 + (1.6 * shape.amplitude) / shape.height,
    '--wave': `${0.45 / shape.air / speed}s`,
  } as CSSProperties;

  return (
    <svg
      viewBox="0 0 600 400"
      role="img"
      aria-label={label}
      className={`boca block h-auto w-full ${buzzing ? 'buzzing' : ''} ${running ? '' : 'paused'}`}
      style={vars}
    >
      <image href={face} width="600" height="400" />
      <ellipse
        className="wave"
        cx="300"
        cy="211"
        rx={shape.width / 2}
        ry={shape.height / 2}
        fill="none"
        stroke="#000"
        strokeWidth="3"
        vectorEffect="non-scaling-stroke"
      />
      <g className="shift" style={{ transform: `translateY(${-7 - shape.pressure}px)` }}>
        <image className="lower" href={lowerLip} width="600" height="400" />
      </g>
      <g className="shift" style={{ transform: `translateY(${4 + shape.pressure}px)` }}>
        <image className="upper" href={upperLip} width="600" height="400" />
      </g>
      <g className="shift centered" style={{ transform: `scale(${shape.width / 120}, ${shape.height / 24})` }}>
        <ellipse className="opening centered" cx="300" cy="211" rx="60" ry="12" fill="#000" />
      </g>
      {[150, 450].map((x) => (
        <circle key={x} cx={x} cy="210" r="9.25" fill="none" stroke="#000" strokeWidth={CORNER[lip - 1]} />
      ))}
      <g fontSize="10" fill="#6b6b6b" className="font-mono">
        <text x="100" y="246">
          cantos firmes
        </text>
        <text x="276" y="310">
          abertura
        </text>
      </g>
    </svg>
  );
}
