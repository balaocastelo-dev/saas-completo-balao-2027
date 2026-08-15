import { DemoProduct, formatBRL } from "@/lib/demo-products";

export function ProductCard({ product }: { product: DemoProduct }) {
  return (
    <div className="group flex flex-col rounded-lg border border-slate-200 bg-white p-4 transition hover:shadow-md">
      <div className="relative mb-3 flex h-32 items-center justify-center rounded-md bg-slate-100 text-xs text-slate-400">
        imagem do produto
        {product.badge && (
          <span className="absolute left-2 top-2 rounded bg-brand px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
            {product.badge}
          </span>
        )}
      </div>
      <span className="text-xs font-medium uppercase tracking-wide text-brand">
        {product.category}
      </span>
      <h3 className="mt-1 line-clamp-2 text-sm font-medium text-slate-800">
        {product.name}
      </h3>
      <div className="mt-2 flex items-baseline gap-2">
        {product.compareAtPrice && (
          <span className="text-xs text-slate-400 line-through">
            {formatBRL(product.compareAtPrice)}
          </span>
        )}
        <span className="text-lg font-bold text-slate-900">
          {formatBRL(product.price)}
        </span>
      </div>
      <button className="mt-3 rounded-md bg-slate-900 py-2 text-sm font-medium text-white transition group-hover:bg-brand">
        Adicionar ao carrinho
      </button>
    </div>
  );
}
