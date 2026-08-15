"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { apiFetch } from "@/lib/api";
import { formatBRL } from "@/lib/format";

type ProductOption = { id: string; name: string; variants: Array<{ id: string; sku: string }> };
type Warehouse = { id: string; name: string };

type OrderDetail = {
  id: string;
  status: string;
  reportedIssue: string;
  diagnosis: string | null;
  solution: string | null;
  customer: { name: string };
  equipment: { kind: string; brand: string | null; model: string | null; serial: string | null };
  estimates: Array<{ id: string; laborCents: number; partsCents: number; totalCents: number; status: string }>;
  parts: Array<{ id: string; quantity: number; productVariant: { sku: string; product: { name: string } } }>;
};

const STATUS_FLOW = [
  "PRE_ATTENDANCE",
  "RECEIVED",
  "TRIAGE",
  "DIAGNOSIS",
  "AWAITING_QUOTE",
  "QUOTE_SENT",
  "APPROVED",
  "AWAITING_PART",
  "IN_REPAIR",
  "TESTING",
  "READY",
  "DELIVERED",
];

export default function ServiceOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [diagnosis, setDiagnosis] = useState("");
  const [labor, setLabor] = useState("0");
  const [partsCost, setPartsCost] = useState("0");
  const [selectedVariant, setSelectedVariant] = useState("");
  const [selectedWarehouse, setSelectedWarehouse] = useState("");

  async function load() {
    const [o, p, w] = await Promise.all([
      apiFetch<OrderDetail>(`/service-orders/${params.id}`),
      apiFetch<ProductOption[]>("/catalog/products"),
      apiFetch<Warehouse[]>("/stock/warehouses"),
    ]);
    setOrder(o);
    setDiagnosis(o.diagnosis ?? "");
    setProducts(p);
    setWarehouses(w);
    if (w[0]) setSelectedWarehouse(w[0].id);
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  async function runAction(action: () => Promise<unknown>) {
    setError(null);
    setMessage(null);
    setBusy(true);
    try {
      await action();
      setMessage("Ação executada com sucesso.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setBusy(false);
    }
  }

  if (!order) {
    return (
      <DashboardShell>
        <p className="text-sm text-slate-400">{error ?? "Carregando OS..."}</p>
      </DashboardShell>
    );
  }

  const currentIndex = STATUS_FLOW.indexOf(order.status);
  const nextStatus = STATUS_FLOW[currentIndex + 1];

  return (
    <DashboardShell>
      <h1 className="mb-1 text-xl font-semibold text-white">
        OS — {order.customer.name} · {order.equipment.kind} {order.equipment.brand}
      </h1>
      <p className="mb-6 text-sm text-slate-400">
        Status: <span className="text-slate-200">{order.status}</span> · Defeito relatado:{" "}
        {order.reportedIssue}
      </p>

      <div className="mb-6 flex flex-wrap items-end gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)] p-4">
        <div className="flex-1 min-w-[200px]">
          <label className="mb-1 block text-xs text-slate-400">Diagnóstico</label>
          <input
            value={diagnosis}
            onChange={(e) => setDiagnosis(e.target.value)}
            className="w-full rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
          />
        </div>
        {nextStatus && (
          <button
            disabled={busy}
            onClick={() =>
              runAction(() =>
                apiFetch(`/service-orders/${order.id}/status`, {
                  method: "POST",
                  body: JSON.stringify({ status: nextStatus, diagnosis }),
                })
              )
            }
            className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60"
          >
            Avançar para {nextStatus}
          </button>
        )}
      </div>

      <div className="mb-6 rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)] p-4">
        <p className="mb-3 text-sm font-medium text-white">Novo orçamento de serviço</p>
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="mb-1 block text-xs text-slate-400">Mão de obra (centavos)</label>
            <input
              value={labor}
              onChange={(e) => setLabor(e.target.value)}
              className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">Peças (centavos)</label>
            <input
              value={partsCost}
              onChange={(e) => setPartsCost(e.target.value)}
              className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
            />
          </div>
          <button
            disabled={busy}
            onClick={() =>
              runAction(() =>
                apiFetch(`/service-orders/${order.id}/estimates`, {
                  method: "POST",
                  body: JSON.stringify({
                    laborCents: Number(labor),
                    partsCents: Number(partsCost),
                  }),
                })
              )
            }
            className="rounded-md border border-brand px-4 py-2 text-sm text-brand hover:bg-brand/10 disabled:opacity-60"
          >
            Enviar orçamento
          </button>
        </div>

        {order.estimates.length > 0 && (
          <ul className="mt-3 space-y-1 text-sm">
            {order.estimates.map((es) => (
              <li key={es.id} className="flex items-center justify-between">
                <span className="text-slate-300">
                  {formatBRL(es.totalCents)} — {es.status}
                </span>
                {es.status === "SENT" && (
                  <button
                    disabled={busy}
                    onClick={() =>
                      runAction(() =>
                        apiFetch(`/service-orders/estimates/${es.id}/approve`, { method: "POST" })
                      )
                    }
                    className="text-xs text-emerald-400 hover:underline"
                  >
                    Aprovar
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mb-6 rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)] p-4">
        <p className="mb-3 text-sm font-medium text-white">Consumir peça do estoque</p>
        <div className="flex flex-wrap items-end gap-3">
          <select
            value={selectedVariant}
            onChange={(e) => setSelectedVariant(e.target.value)}
            className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
          >
            <option value="">Selecione a peça</option>
            {products.map((p) =>
              p.variants.map((v) => (
                <option key={v.id} value={v.id}>
                  {p.name} ({v.sku})
                </option>
              ))
            )}
          </select>
          <select
            value={selectedWarehouse}
            onChange={(e) => setSelectedWarehouse(e.target.value)}
            className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
          >
            {warehouses.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>
          <button
            disabled={busy || !selectedVariant}
            onClick={() =>
              runAction(() =>
                apiFetch(`/service-orders/${order.id}/parts`, {
                  method: "POST",
                  body: JSON.stringify({
                    productVariantId: selectedVariant,
                    warehouseId: selectedWarehouse,
                    quantity: 1,
                  }),
                })
              )
            }
            className="rounded-md border border-brand px-4 py-2 text-sm text-brand hover:bg-brand/10 disabled:opacity-60"
          >
            Consumir 1 unidade
          </button>
        </div>

        {order.parts.length > 0 && (
          <ul className="mt-3 text-sm text-slate-300">
            {order.parts.map((part) => (
              <li key={part.id}>
                {part.quantity}x {part.productVariant.product.name} ({part.productVariant.sku})
              </li>
            ))}
          </ul>
        )}
      </div>

      {message && <p className="text-xs text-emerald-400">{message}</p>}
      {error && <p className="text-xs text-red-400">{error}</p>}
    </DashboardShell>
  );
}
