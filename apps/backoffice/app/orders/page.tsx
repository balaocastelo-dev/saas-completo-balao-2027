"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard-shell";
import { apiFetch } from "@/lib/api";
import { formatBRL } from "@/lib/format";

type Customer = { id: string; name: string };
type ProductOption = {
  id: string;
  name: string;
  variants: Array<{ id: string; sku: string; prices: Array<{ amountCents: number }> }>;
};
type SalesOrder = {
  id: string;
  status: string;
  totalCents: number;
  customer: { name: string } | null;
  createdAt: string;
};

const STATUS_LABEL: Record<string, string> = {
  QUOTE: "Orçamento",
  NEGOTIATION: "Negociação",
  CONFIRMED: "Confirmado",
  PAID: "Pago",
  SEPARATION: "Separação",
  SHIPPED: "Enviado",
  DELIVERED: "Entregue",
  CANCELLED: "Cancelado",
  RETURNED: "Devolvido",
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<SalesOrder[] | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [customerId, setCustomerId] = useState("");
  const [cart, setCart] = useState<
    Array<{ productVariantId: string; label: string; quantity: number; unitPriceCents: number }>
  >([]);
  const [selectedVariant, setSelectedVariant] = useState("");
  const [qty, setQty] = useState("1");

  async function load() {
    const [o, c, p] = await Promise.all([
      apiFetch<SalesOrder[]>("/sales/orders"),
      apiFetch<Customer[]>("/sales/customers"),
      apiFetch<ProductOption[]>("/catalog/products"),
    ]);
    setOrders(o);
    setCustomers(c);
    setProducts(p);
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  function addToCart() {
    const [productId, variantId] = selectedVariant.split("::");
    const product = products.find((p) => p.id === productId);
    const variant = product?.variants.find((v) => v.id === variantId);
    if (!product || !variant) return;
    const unitPriceCents = variant.prices[0]?.amountCents ?? 0;
    setCart([
      ...cart,
      {
        productVariantId: variant.id,
        label: `${product.name} (${variant.sku})`,
        quantity: Number(qty),
        unitPriceCents,
      },
    ]);
    setSelectedVariant("");
    setQty("1");
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (cart.length === 0) {
      setError("Adicione ao menos um item ao pedido.");
      return;
    }
    setSaving(true);
    try {
      await apiFetch("/sales/orders", {
        method: "POST",
        body: JSON.stringify({
          customerId: customerId || undefined,
          items: cart.map(({ productVariantId, quantity, unitPriceCents }) => ({
            productVariantId,
            quantity,
            unitPriceCents,
          })),
        }),
      });
      setCart([]);
      setCustomerId("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardShell>
      <h1 className="mb-1 text-xl font-semibold text-white">Pedidos de venda</h1>
      <p className="mb-6 text-sm text-slate-400">
        Fluxo: orçamento → confirmado → pago (baixa estoque + recebível + comissão).
      </p>

      <form
        onSubmit={handleCreate}
        className="mb-8 space-y-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)] p-4"
      >
        <p className="text-sm font-medium text-white">Novo orçamento/pedido</p>
        <select
          value={customerId}
          onChange={(e) => setCustomerId(e.target.value)}
          className="w-full rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
        >
          <option value="">Cliente não identificado</option>
          {customers.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <div className="grid gap-2 sm:grid-cols-4">
          <select
            value={selectedVariant}
            onChange={(e) => setSelectedVariant(e.target.value)}
            className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white sm:col-span-2"
          >
            <option value="">Selecione um produto</option>
            {products.map((p) =>
              p.variants.map((v) => (
                <option key={v.id} value={`${p.id}::${v.id}`}>
                  {p.name} ({v.sku}) —{" "}
                  {v.prices[0] ? formatBRL(v.prices[0].amountCents) : "sem preço"}
                </option>
              ))
            )}
          </select>
          <input
            type="number"
            min={1}
            value={qty}
            onChange={(e) => setQty(e.target.value)}
            className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
          />
          <button
            type="button"
            onClick={addToCart}
            disabled={!selectedVariant}
            className="rounded-md border border-brand px-3 py-2 text-sm text-brand hover:bg-brand/10 disabled:opacity-50"
          >
            Adicionar item
          </button>
        </div>

        {cart.length > 0 && (
          <ul className="rounded-md border border-[var(--color-border)] text-sm">
            {cart.map((item, idx) => (
              <li
                key={idx}
                className="flex items-center justify-between border-b border-[var(--color-border)] px-3 py-2 last:border-0"
              >
                <span className="text-slate-200">
                  {item.quantity}x {item.label}
                </span>
                <span className="text-slate-400">
                  {formatBRL(item.unitPriceCents * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
        )}

        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {saving ? "Salvando..." : "Criar orçamento"}
        </button>
        {error && <p className="text-xs text-red-400">{error}</p>}
      </form>

      <div className="overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--color-border)] text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-2">Cliente</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2">Total</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {orders?.map((order) => (
              <tr key={order.id}>
                <td className="px-4 py-2 text-slate-200">
                  {order.customer?.name ?? "Cliente não identificado"}
                </td>
                <td className="px-4 py-2 text-slate-400">
                  {STATUS_LABEL[order.status] ?? order.status}
                </td>
                <td className="px-4 py-2 text-slate-200">{formatBRL(order.totalCents)}</td>
                <td className="px-4 py-2 text-right">
                  <Link href={`/orders/${order.id}`} className="text-xs text-brand hover:underline">
                    Abrir
                  </Link>
                </td>
              </tr>
            ))}
            {orders?.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-slate-500">
                  Nenhum pedido ainda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
