export function Dot({ filled }: { filled: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block h-3 w-3 rounded-full border-[1.5px] border-black ${filled ? 'bg-black' : 'bg-white'}`}
    />
  );
}
