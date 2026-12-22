import type { ReactNode } from 'react';

/** Contêiner de página com o padding lateral do protótipo (48px no desktop). */
export function Page({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-[1536px] px-4 sm:px-8 lg:px-12">{children}</div>;
}
