"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import { formatBRL } from "@/lib/demo-products";

export default function CartPage() {
  const { items, removeItem, updateQuantity, totalCents } = useCart();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="mb-2 text-xl font-semibold text-white">Seu carrinho está vazio</h1>
        <p className="mb-6 text-sm text-muted">
          Volte ao catálogo e adicione produtos para continuar.
        </p>
        <Link href="/" className="text-brand hover:underline">
          Voltar à loja
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-6 text-xl font-semibold text-white">Seu carrinho</h1>

      <ul className="mb-6 space-y-3">
        {items.map((item) => (
          <li
            key={item.product.id}
            className="flex items-center justify-between rounded-lg border border-panel-border bg-panel p-4"
          >
            <div>
              <p className="text-sm font-medium text-slate-100">{item.product.name}</p>
              <p className="text-xs text-muted">{formatBRL(item.product.price)} cada</p>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min={1}
                value={item.quantity}
                onChange={(e) => updateQuantity(item.product.id, Number(e.target.value))}
                className="w-16 rounded-md border border-panel-border bg-black/30 px-2 py-1 text-center text-sm text-white"
              />
              <span className="w-24 text-right text-sm text-slate-200">
                {formatBRL(item.product.price * item.quantity)}
              </span>
              <button
                onClick={() => removeItem(item.product.id)}
                className="text-xs text-red-400 hover:underline"
              >
                remover
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-between rounded-lg border border-panel-border bg-panel p-4">
        <span className="text-sm text-muted">Total</span>
        <span className="text-xl font-bold text-white">{formatBRL(totalCents)}</span>
      </div>

      <Link
        href="/checkout"
        className="mt-6 block rounded-md bg-brand py-3 text-center text-sm font-semibold text-white hover:bg-brand-dark"
      >
        Continuar para o checkout
      </Link>
    </div>
  );
}
