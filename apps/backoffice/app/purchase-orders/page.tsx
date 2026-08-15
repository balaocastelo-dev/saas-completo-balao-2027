"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { apiFetch } from "@/lib/api";
import { formatBRL } from "@/lib/format";

type Supplier = { id: string; name: string };
type ProductOption = {
  id: string;
  name: string;
  variants: Array<{ id: string; sku: string; prices: Array<{ amountCents: number }> }>;
};
type PurchaseOrder = {
  id: string;
  status: string;
  totalCents: number;
  supplier: { name: string };
  items: Array<{ id: string; productVariantId: string; quantity: number; receivedQuantity: number }>;
};

const STATUS_LABEL: Record<string, string> = {
  REQUESTED: "Solicitado",
  QUOTING: "Cotando",
  APPROVED: "Aprovado",
  ORDERED: "Pedido enviado",
  PARTIALLY_RECEIVED: "Recebido parcialmente",
  RECEIVED: "Recebido",
  CANCELLED: "Cancelado",
};

export default function PurchaseOrdersPage() {
  const [orders, setOrders] = useState<PurchaseOrder[] | null>(null);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [supplierId, setSupplierId] = useState("");
  const [cart, setCart] = useState<
    Array<{ productVariantId: string; label: string; quantity: number; unitCostCents: number }>
  >([]);
  const [selectedVariant, setSelectedVariant] = useState("");
  const [qty, setQty] = useState("1");
  const [cost, setCost] = useState("0");

  async function load() {
    const [o, s, p] = await Promise.all([
      apiFetch<PurchaseOrder[]>("/purchasing/orders"),
      apiFetch<Supplier[]>("/purchasing/suppliers"),
      apiFetch<ProductOption[]>("/catalog/products"),
    ]);
    setOrders(o);
    setSuppliers(s);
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
    setCart([
      ...cart,
      {
        productVariantId: variant.id,
        label: `${product.name} (${variant.sku})`,
        quantity: Number(qty),
        unitCostCents: Number(cost),
      },
    ]);
    setSelectedVariant("");
    setQty("1");
    setCost("0");
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!supplierId || cart.length === 0) {
      setError("Selecione fornecedor e ao menos um item.");
      return;
    }
    setBusy(true);
    try {
      await apiFetch("/purchasing/orders", {
        method: "POST",
        body: JSON.stringify({ supplierId, items: cart }),
      });
      setCart([]);
      setSupplierId("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setBusy(false);
    }
  }

  async function handleReceive(order: PurchaseOrder) {
    setError(null);
    setBusy(true);
    try {
      const pending = order.items
        .filter((i) => i.receivedQuantity < i.quantity)
        .map((i) => ({
          productVariantId: i.productVariantId,
          quantity: i.quantity - i.receivedQuantity,
          unitCostCents: 0,
        }));
      await apiFetch(`/purchasing/orders/${order.id}/receive`, {
        method: "POST",
        body: JSON.stringify({ items: pending }),
      });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setBusy(false);
    }
  }

  return (
    <DashboardShell>
      <h1 className="mb-1 text-xl font-semibold text-white">Pedidos de compra</h1>
      <p className="mb-6 text-sm text-slate-400">
        Recebimento gera entrada de estoque e conta a pagar automaticamente.
      </p>

      <form
        onSubmit={handleCreate}
        className="mb-8 space-y-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)] p-4"
      >
        <select
          value={supplierId}
          onChange={(e) => setSupplierId(e.target.value)}
          className="w-full rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
        >
          <option value="">Selecione o fornecedor</option>
          {suppliers.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>

        <div className="grid gap-2 sm:grid-cols-5">
          <select
            value={selectedVariant}
            onChange={(e) => setSelectedVariant(e.target.value)}
            className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white sm:col-span-2"
          >
            <option value="">Produto</option>
            {products.map((p) =>
              p.variants.map((v) => (
                <option key={v.id} value={`${p.id}::${v.id}`}>
                  {p.name} ({v.sku})
                </option>
              ))
            )}
          </select>
          <input
            type="number"
            min={1}
            placeholder="Qtd"
            value={qty}
            onChange={(e) => setQty(e.target.value)}
            className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
          />
          <input
            type="number"
            min={0}
            placeholder="Custo (centavos)"
            value={cost}
            onChange={(e) => setCost(e.target.value)}
            className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
          />
          <button
            type="button"
            onClick={addToCart}
            disabled={!selectedVariant}
            className="rounded-md border border-brand px-3 py-2 text-sm text-brand hover:bg-brand/10 disabled:opacity-50"
          >
            Adicionar
          </button>
        </div>

        {cart.length > 0 && (
          <ul className="rounded-md border border-[var(--color-border)] text-sm">
            {cart.map((item, idx) => (
              <li
                key={idx}
                className="flex justify-between border-b border-[var(--color-border)] px-3 py-2 last:border-0"
              >
                <span className="text-slate-200">
                  {item.quantity}x {item.label}
                </span>
                <span className="text-slate-400">{formatBRL(item.unitCostCents)}</span>
              </li>
            ))}
          </ul>
        )}

        <button
          type="submit"
          disabled={busy}
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {busy ? "Salvando..." : "Criar pedido de compra"}
        </button>
        {error && <p className="text-xs text-red-400">{error}</p>}
      </form>

      <div className="overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--color-border)] text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-2">Fornecedor</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2">Total</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {orders?.map((order) => (
              <tr key={order.id}>
                <td className="px-4 py-2 text-slate-200">{order.supplier.name}</td>
                <td className="px-4 py-2 text-slate-400">
                  {STATUS_LABEL[order.status] ?? order.status}
                </td>
                <td className="px-4 py-2 text-slate-200">{formatBRL(order.totalCents)}</td>
                <td className="px-4 py-2 text-right">
                  {order.status !== "RECEIVED" && order.status !== "CANCELLED" && (
                    <button
                      disabled={busy}
                      onClick={() => handleReceive(order)}
                      className="text-xs text-brand hover:underline"
                    >
                      Receber pendentes
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {orders?.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-slate-500">
                  Nenhum pedido de compra ainda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
