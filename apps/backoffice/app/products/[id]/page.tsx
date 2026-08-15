"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { apiFetch } from "@/lib/api";
import { formatBRL } from "@/lib/format";

type ProductDetail = {
  id: string;
  name: string;
  isSerialized: boolean;
  category: { name: string } | null;
  brand: { name: string } | null;
  variants: Array<{
    id: string;
    sku: string;
    prices: Array<{ amountCents: number }>;
    serialNumbers: Array<{ serial: string; status: string }>;
  }>;
};

type Warehouse = { id: string; name: string; code: string };
type Balance = { balance: number };

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [balance, setBalance] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [qty, setQty] = useState("1");
  const [serialsInput, setSerialsInput] = useState("");
  const [warehouseId, setWarehouseId] = useState("");

  async function load() {
    const [p, w] = await Promise.all([
      apiFetch<ProductDetail>(`/catalog/products/${params.id}`),
      apiFetch<Warehouse[]>("/stock/warehouses"),
    ]);
    setProduct(p);
    setWarehouses(w);
    if (w[0]) setWarehouseId(w[0].id);

    const variant = p.variants[0];
    if (variant) {
      const b = await apiFetch<Balance>(`/stock/balance/${variant.id}`);
      setBalance(b.balance);
    }
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  async function handleReceive(e: React.FormEvent) {
    e.preventDefault();
    if (!product) return;
    const variant = product.variants[0];
    setError(null);
    setMessage(null);
    setSaving(true);
    try {
      const serials = serialsInput
        .split(/[\n,]/)
        .map((s) => s.trim())
        .filter(Boolean);

      await apiFetch("/stock/receive", {
        method: "POST",
        body: JSON.stringify({
          productVariantId: variant.id,
          warehouseId,
          ...(product.isSerialized
            ? { serials }
            : { quantity: Number(qty) }),
          documentType: "ManualReceipt",
        }),
      });
      setMessage("Estoque recebido com sucesso.");
      setSerialsInput("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setSaving(false);
    }
  }

  if (!product) {
    return (
      <DashboardShell>
        <p className="text-sm text-slate-400">
          {error ?? "Carregando produto..."}
        </p>
      </DashboardShell>
    );
  }

  const variant = product.variants[0];
  const price = variant?.prices[0]?.amountCents;

  return (
    <DashboardShell>
      <h1 className="mb-1 text-xl font-semibold text-white">{product.name}</h1>
      <p className="mb-6 text-sm text-slate-400">
        SKU {variant?.sku} · {product.category?.name ?? "sem categoria"} ·{" "}
        {product.isSerialized ? "controlado por série" : "controlado por quantidade"}
      </p>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)] p-4">
          <p className="text-xs text-slate-400">Preço</p>
          <p className="mt-1 text-lg font-semibold text-white">
            {price !== undefined ? formatBRL(price) : "—"}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)] p-4">
          <p className="text-xs text-slate-400">Saldo em estoque</p>
          <p className="mt-1 text-lg font-semibold text-white">
            {balance ?? "—"}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)] p-4">
          <p className="text-xs text-slate-400">Marca</p>
          <p className="mt-1 text-lg font-semibold text-white">
            {product.brand?.name ?? "—"}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleReceive}
        className="mb-6 space-y-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)] p-4"
      >
        <p className="text-sm font-medium text-white">Receber estoque (compra)</p>
        <div className="grid gap-3 sm:grid-cols-3">
          <select
            value={warehouseId}
            onChange={(e) => setWarehouseId(e.target.value)}
            className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
          >
            {warehouses.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>

          {product.isSerialized ? (
            <textarea
              placeholder="Números de série (um por linha)"
              value={serialsInput}
              onChange={(e) => setSerialsInput(e.target.value)}
              className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white sm:col-span-2"
              rows={2}
            />
          ) : (
            <input
              type="number"
              min={1}
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
            />
          )}
        </div>
        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {saving ? "Registrando..." : "Registrar recebimento"}
        </button>
        {message && <p className="text-xs text-emerald-400">{message}</p>}
        {error && <p className="text-xs text-red-400">{error}</p>}
      </form>

      {product.isSerialized && (
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)]">
          <p className="border-b border-[var(--color-border)] px-4 py-3 text-sm font-medium text-white">
            Números de série
          </p>
          <ul className="divide-y divide-[var(--color-border)]">
            {variant?.serialNumbers.map((s) => (
              <li
                key={s.serial}
                className="flex items-center justify-between px-4 py-2 text-sm"
              >
                <span className="font-mono text-slate-200">{s.serial}</span>
                <span className="text-xs text-slate-400">{s.status}</span>
              </li>
            ))}
            {variant?.serialNumbers.length === 0 && (
              <li className="px-4 py-4 text-center text-sm text-slate-500">
                Nenhum serial recebido ainda.
              </li>
            )}
          </ul>
        </div>
      )}
    </DashboardShell>
  );
}
