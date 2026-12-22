export function Chip({ children }: { children: string }) {
  return (
    <span className="w-fit rounded-full border-[1.5px] border-black px-3 py-[6px] font-mono text-[11px] font-medium tracking-[0.04em]">
      {children}
    </span>
  );
}
