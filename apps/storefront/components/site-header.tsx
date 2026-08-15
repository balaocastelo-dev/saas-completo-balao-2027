const NAV_ITEMS = [
  "Notebooks",
  "Hardware",
  "Periféricos",
  "Gamer",
  "Seminovos",
  "Assistência Técnica",
];

export function SiteHeader() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-4">
        <a href="/" className="flex items-center gap-2 shrink-0">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
            BI
          </span>
          <span className="text-lg font-bold leading-tight text-slate-900">
            Balão<span className="text-brand"> da Informática</span>
          </span>
        </a>

        <div className="hidden flex-1 md:block">
          <input
            type="search"
            placeholder="Buscar produtos, marcas, categorias..."
            className="w-full rounded-md border border-slate-300 px-4 py-2 text-sm focus:border-brand focus:outline-none"
          />
        </div>

        <a
          href="https://wa.me/5519987510267"
          target="_blank"
          rel="noreferrer"
          className="hidden shrink-0 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 sm:block"
        >
          WhatsApp
        </a>
      </div>
      <nav className="border-t border-slate-100">
        <div className="mx-auto flex max-w-6xl gap-6 overflow-x-auto px-4 py-2 text-sm font-medium text-slate-600">
          {NAV_ITEMS.map((item) => (
            <a
              key={item}
              href="#"
              className="whitespace-nowrap hover:text-brand"
            >
              {item}
            </a>
          ))}
        </div>
      </nav>
    </header>
  );
}
