"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { apiFetch } from "@/lib/api";
import { formatBRL } from "@/lib/format";

type OrderDetail = {
  id: string;
  status: string;
  totalCents: number;
  customer: { name: string } | null;
  items: Array<{
    id: string;
    quantity: number;
    unitPriceCents: number;
    totalCents: number;
    productVariant: { sku: string; product: { name: string } };
  }>;
  payments: Array<{ id: string; method: string; amountCents: number; status: string }>;
};

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [amount, setAmount] = useState("");

  async function load() {
    const o = await apiFetch<OrderDetail>(`/sales/orders/${params.id}`);
    setOrder(o);
    setAmount(String(o.totalCents));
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
        <p className="text-sm text-slate-400">{error ?? "Carregando pedido..."}</p>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell>
      <h1 className="mb-1 text-xl font-semibold text-white">
        Pedido {order.customer?.name ?? "cliente não identificado"}
      </h1>
      <p className="mb-6 text-sm text-slate-400">
        Status: <span className="text-slate-200">{order.status}</span> · Total{" "}
        {formatBRL(order.totalCents)}
      </p>

      <div className="mb-6 overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--color-border)] text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-2">Item</th>
              <th className="px-4 py-2">Qtd</th>
              <th className="px-4 py-2">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {order.items.map((item) => (
              <tr key={item.id}>
                <td className="px-4 py-2 text-slate-200">
                  {item.productVariant.product.name} ({item.productVariant.sku})
                </td>
                <td className="px-4 py-2 text-slate-400">{item.quantity}</td>
                <td className="px-4 py-2 text-slate-200">{formatBRL(item.totalCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mb-6 flex flex-wrap gap-3">
        {order.status === "QUOTE" && (
          <button
            disabled={busy}
            onClick={() =>
              runAction(() => apiFetch(`/sales/orders/${order.id}/confirm`, { method: "POST" }))
            }
            className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60"
          >
            Confirmar pedido
          </button>
        )}
        {order.status !== "CANCELLED" && order.status !== "PAID" && (
          <button
            disabled={busy}
            onClick={() =>
              runAction(() => apiFetch(`/sales/orders/${order.id}/cancel`, { method: "POST" }))
            }
            className="rounded-md border border-red-500/50 px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 disabled:opacity-60"
          >
            Cancelar
          </button>
        )}
      </div>

      {order.status !== "PAID" && order.status !== "CANCELLED" && (
        <div className="mb-6 flex items-end gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)] p-4">
          <div>
            <label className="mb-1 block text-xs text-slate-400">Valor (centavos)</label>
            <input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
            />
          </div>
          <button
            disabled={busy}
            onClick={() =>
              runAction(() =>
                apiFetch(`/sales/orders/${order.id}/payments`, {
                  method: "POST",
                  body: JSON.stringify({ method: "PIX", amountCents: Number(amount) }),
                })
              )
            }
            className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            Registrar pagamento (Pix)
          </button>
        </div>
      )}

      {message && <p className="text-xs text-emerald-400">{message}</p>}
      {error && <p className="text-xs text-red-400">{error}</p>}

      {order.payments.length > 0 && (
        <div className="mt-6 rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)]">
          <p className="border-b border-[var(--color-border)] px-4 py-3 text-sm font-medium text-white">
            Pagamentos
          </p>
          <ul className="divide-y divide-[var(--color-border)]">
            {order.payments.map((p) => (
              <li key={p.id} className="flex justify-between px-4 py-2 text-sm">
                <span className="text-slate-300">{p.method}</span>
                <span className="text-slate-200">{formatBRL(p.amountCents)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </DashboardShell>
  );
}
