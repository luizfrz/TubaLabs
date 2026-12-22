import type { ReactNode } from 'react';

export function Legend({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-5 text-[13px]">{children}</div>;
}
