import { DEMO_PRODUCTS } from "@/lib/demo-products";
import { ProductCard } from "@/components/product-card";

const CATEGORIES = [
  "Computadores",
  "Notebooks",
  "Periféricos",
  "Monitores",
  "Games",
  "Impressão",
  "Segurança",
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <section className="mb-10 overflow-hidden rounded-xl border border-panel-border bg-panel px-8 py-12">
        <p className="text-sm font-medium uppercase tracking-widest text-brand">
          Loja física em Campinas — Retirada e assistência
        </p>
        <h1 className="mt-2 max-w-xl text-3xl font-bold text-white sm:text-4xl">
          Monte, compre e resolva sua informática no mesmo lugar.
        </h1>
        <p className="mt-3 max-w-lg text-muted">
          PCs, notebooks, peças, upgrades e assistência técnica com
          atendimento humano pelo WhatsApp e retirada em Campinas.
          Catálogo de demonstração — em breve integrado ao catálogo oficial.
        </p>
        <a
          href="https://wa.me/5519987510267"
          target="_blank"
          rel="noreferrer"
          className="mt-6 inline-block rounded-md bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
        >
          Falar no WhatsApp agora
        </a>
      </section>

      <section className="mb-10">
        <h2 className="mb-4 text-lg font-semibold text-white">
          Departamentos
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {CATEGORIES.map((cat) => (
            <a
              key={cat}
              href="#"
              className="rounded-lg border border-panel-border bg-panel px-3 py-4 text-center text-sm font-medium text-slate-200 hover:border-brand hover:text-brand"
            >
              {cat}
            </a>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">
            Produtos em destaque (fictícios)
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {DEMO_PRODUCTS.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="mt-10 rounded-xl border border-panel-border bg-panel px-8 py-8 text-center">
        <p className="text-sm uppercase tracking-widest text-brand">
          📍 Visite nossa loja física
        </p>
        <h2 className="mt-2 text-xl font-bold text-white">
          Av. Anchieta, 789 — Cambuí, Campinas/SP
        </h2>
        <p className="mt-1 text-muted">
          Seg–Sex 09h–18h | Sáb 09h–13h · (19) 3255-1661
        </p>
      </section>
    </div>
  );
}
