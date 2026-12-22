/** Acidentes: ♭ e ♯ na fonte Noto Music (as outras fontes não os desenham bem). */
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
