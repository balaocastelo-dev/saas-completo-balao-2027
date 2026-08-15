"use client";

import { DemoProduct, formatBRL } from "@/lib/demo-products";
import { useCart } from "@/lib/cart-context";

export function ProductCard({ product }: { product: DemoProduct }) {
  const { addItem } = useCart();

  return (
    <div className="group flex flex-col rounded-lg border border-panel-border bg-panel p-4 transition hover:border-brand/60">
      <div className="relative mb-3 flex h-32 items-center justify-center rounded-md bg-white/5 text-xs text-muted">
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
      <h3 className="mt-1 line-clamp-2 text-sm font-medium text-slate-100">
        {product.name}
      </h3>
      <div className="mt-2 flex items-baseline gap-2">
        {product.compareAtPrice && (
          <span className="text-xs text-muted line-through">
            {formatBRL(product.compareAtPrice)}
          </span>
        )}
        <span className="text-lg font-bold text-white">
          {formatBRL(product.price)}
        </span>
      </div>
      <button
        onClick={() => addItem(product)}
        className="mt-3 rounded-md bg-brand py-2 text-sm font-medium text-white transition group-hover:bg-brand-dark"
      >
        Adicionar ao carrinho
      </button>
    </div>
  );
}
