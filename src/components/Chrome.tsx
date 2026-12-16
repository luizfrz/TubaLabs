import type { ReactNode } from 'react';
import { NavLink } from 'react-router';

const NAV = [
  { to: '/leitura', label: 'Praticar' },
  { to: '/embocadura', label: 'Embocadura' },
  { to: '/escala', label: 'Escalas' },
  { to: '/dedilhados', label: 'Dedilhados' },
  { to: '/progresso', label: 'Progresso' },
];

export function Header() {
  return (
    <header className="border-b-[1.5px] border-black">
      <div className="mx-auto flex max-w-[1536px] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4 sm:px-8 lg:px-12 lg:py-5">
        <div className="flex items-center gap-[10px]">
          <img
            src={`${import.meta.env.BASE_URL}icons/icone-de-silhueta-preta-de-um-instrumento-musical-tuba_1313253-18511.avif`}
            alt=""
            className="logo h-12 w-auto"
          />
          <span className="wonk font-display text-[24px] font-semibold tracking-[0.02em]">Tuba Lab</span>
        </div>

        <nav aria-label="Principal" className="order-last flex w-full gap-7 overflow-x-auto lg:order-none lg:w-auto lg:gap-9">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-[15px] ${isActive ? 'font-semibold text-black underline underline-offset-4' : 'font-medium text-mute'}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          aria-label="Alternar modo claro/escuro"
          onClick={() => {
            const dark = document.documentElement.classList.toggle('dark');
            localStorage.setItem('tema', dark ? 'escuro' : 'claro');
          }}
          className="flex items-center gap-2 rounded-full border-[1.5px] border-black bg-transparent px-3 py-[5px] text-black"
        >
          <span aria-hidden="true" className="font-music text-[24px] leading-none">
            𝄢
          </span>
          <span aria-hidden="true" className="text-[18px] leading-none [.dark_&]:hidden">
            ☾
          </span>
          <span aria-hidden="true" className="hidden text-[18px] leading-none [.dark_&]:inline">
            ☀
          </span>
        </button>

      </div>
    </header>
  );
}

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

/** Contêiner de página com o padding lateral do protótipo (48px no desktop). */
export function Page({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-[1536px] px-4 sm:px-8 lg:px-12">{children}</div>;
}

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

export function Legend({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-5 text-[13px]">{children}</div>;
}

export function Dot({ filled }: { filled: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block h-3 w-3 rounded-full border-[1.5px] border-black ${filled ? 'bg-black' : 'bg-white'}`}
    />
  );
}
