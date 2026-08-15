import Image from "next/image";
import { TopBar } from "@/components/top-bar";
import { CartLink } from "@/components/cart-link";

const NAV_ITEMS = [
  { label: "Computadores", href: "#" },
  { label: "Notebooks", href: "#" },
  { label: "Hardware", href: "#" },
  { label: "Periféricos", href: "#" },
  { label: "Monitores", href: "#" },
  { label: "Games", href: "#" },
  { label: "Impressão", href: "#" },
  { label: "Segurança", href: "#" },
  { label: "Seminovos", href: "#" },
  { label: "Licenças", href: "#" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-panel-border bg-[#090b11]/95 backdrop-blur">
      <TopBar />
      <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-4">
        <a href="/" className="flex shrink-0 items-center">
          <Image
            src="/logo.png"
            alt="Balão da Informática"
            width={160}
            height={49}
            priority
            className="h-10 w-auto"
          />
        </a>

        <div className="hidden flex-1 md:block">
          <input
            type="search"
            placeholder="Buscar produtos, marcas, categorias..."
            className="w-full rounded-md border border-panel-border bg-black/30 px-4 py-2 text-sm text-white placeholder:text-muted focus:border-brand focus:outline-none"
          />
        </div>

        <CartLink />

        <a
          href="https://wa.me/5519987510267"
          target="_blank"
          rel="noreferrer"
          className="hidden shrink-0 rounded-md bg-brand px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-dark sm:block"
        >
          WhatsApp
        </a>
      </div>
      <nav className="border-t border-panel-border">
        <div className="mx-auto flex max-w-6xl gap-6 overflow-x-auto px-4 py-2 text-sm font-medium text-slate-300">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="whitespace-nowrap hover:text-brand"
            >
              {item.label}
            </a>
          ))}
        </div>
      </nav>
    </header>
  );
}
