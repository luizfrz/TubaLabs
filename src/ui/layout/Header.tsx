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
            src={`${import.meta.env.BASE_URL}icons/logo-tuba.avif`}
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
