import { DEMO_PRODUCTS } from "@/lib/demo-products";
import { ProductCard } from "@/components/product-card";

const CATEGORIES = [
  "Notebooks",
  "Hardware",
  "Periféricos",
  "Gamer",
  "Seminovos",
  "Licenças",
  "Assistência Técnica",
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <section className="mb-10 overflow-hidden rounded-xl bg-gradient-to-r from-brand-dark to-brand px-8 py-12 text-white">
        <p className="text-sm font-medium uppercase tracking-widest text-brand-light">
          Campinas/SP e Região Metropolitana
        </p>
        <h1 className="mt-2 max-w-xl text-3xl font-bold sm:text-4xl">
          Computadores, notebooks e assistência técnica com quem entende do
          assunto.
        </h1>
        <p className="mt-3 max-w-lg text-brand-light">
          Retirada na loja, entrega local e envio para todo o Brasil. Catálogo
          de demonstração — em breve dados reais do catálogo atual.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="mb-4 text-lg font-semibold text-slate-800">
          Departamentos
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {CATEGORIES.map((cat) => (
            <a
              key={cat}
              href="#"
              className="rounded-lg border border-slate-200 bg-white px-3 py-4 text-center text-sm font-medium text-slate-700 hover:border-brand hover:text-brand"
            >
              {cat}
            </a>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-800">
            Produtos em destaque (fictícios)
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {DEMO_PRODUCTS.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
