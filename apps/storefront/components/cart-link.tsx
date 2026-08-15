"use client";

import { useCart } from "@/lib/cart-context";

export function CartLink() {
  const { count } = useCart();

  return (
    <a
      href="/cart"
      className="relative flex shrink-0 items-center gap-1 rounded-md border border-panel-border px-3 py-2 text-sm font-medium text-slate-200 hover:border-brand hover:text-brand"
    >
      Carrinho
      {count > 0 && (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-xs font-semibold text-white">
          {count}
        </span>
      )}
    </a>
  );
}
