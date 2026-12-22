import type { ReactNode } from 'react';

export function SectionTitle({ eyebrow, title, aside }: { eyebrow: string; title: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex flex-col gap-6 border-t-[1.5px] border-black pb-6 pt-10 md:flex-row md:items-end md:justify-between lg:pt-12">
      <div className="flex flex-col gap-[10px]">
        <p className="eyebrow m-0">{eyebrow}</p>
        <h2 className="wonk m-0 font-display text-[28px] font-normal leading-[1.2] tracking-[-0.01em] sm:text-[40px] sm:leading-[48px]">
          {title}
        </h2>
      </div>
      {aside}
    </div>
  );
}
