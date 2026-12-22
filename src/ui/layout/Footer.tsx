import type { ReactNode } from 'react';

export function Footer({ children, version }: { children: ReactNode; version: string }) {
  return (
    <footer className="bg-black text-snow">
      <div className="mx-auto flex max-w-[1536px] flex-col gap-3 px-4 py-7 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
        <p className="m-0 text-[14px]">{children}</p>
        <p className="m-0 font-mono text-[11px] font-medium tracking-[0.06em] text-snow/70">{version}</p>
      </div>
    </footer>
  );
}
