"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { apiFetch } from "@/lib/api";
import { formatBRL } from "@/lib/format";

type SalesOrderOption = { id: string; customer: { name: string } | null };
type ShipmentEvent = { id: string; status: string; description: string | null; occurredAt: string };
type Shipment = {
  id: string;
  mode: string;
  status: string;
  destination: string;
  costCents: number | null;
  trackingCode: string | null;
  salesOrder: { customer: { name: string } | null } | null;
  events: ShipmentEvent[];
};

const STATUS_LABEL: Record<string, string> = {
  PENDING: "Pendente",
  QUOTED: "Cotado",
  LABEL_GENERATED: "Etiqueta gerada",
  IN_TRANSIT: "Em trânsito",
  DELIVERED: "Entregue",
  FAILED: "Falha",
  CANCELLED: "Cancelado",
};

const MODE_LABEL: Record<string, string> = {
  PICKUP: "Retirada na loja",
  LOCAL_DELIVERY: "Entrega local",
  NATIONAL_SHIPPING: "Envio nacional",
};

export default function ShippingPage() {
  const [shipments, setShipments] = useState<Shipment[] | null>(null);
  const [orders, setOrders] = useState<SalesOrderOption[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [form, setForm] = useState({
    salesOrderId: "",
    mode: "LOCAL_DELIVERY",
    destination: "",
    costCents: "0",
  });

  async function load() {
    const [s, o] = await Promise.all([
      apiFetch<Shipment[]>("/shipping/shipments"),
      apiFetch<SalesOrderOption[]>("/sales/orders"),
    ]);
    setShipments(s);
    setOrders(o);
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await apiFetch("/shipping/shipments", {
        method: "POST",
        body: JSON.stringify({
          salesOrderId: form.salesOrderId || undefined,
          mode: form.mode,
          destination: form.destination,
          costCents: Number(form.costCents),
        }),
      });
      setForm({ salesOrderId: "", mode: "LOCAL_DELIVERY", destination: "", costCents: "0" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setBusy(false);
    }
  }

  async function advance(shipment: Shipment, status: string) {
    setBusy(true);
    setError(null);
    try {
      await apiFetch(`/shipping/shipments/${shipment.id}/events`, {
        method: "POST",
        body: JSON.stringify({ status, description: `Atualizado manualmente para ${status}` }),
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
      <h1 className="mb-1 text-xl font-semibold text-white">Expedição e entregas</h1>
      <p className="mb-6 text-sm text-slate-400">
        Modo manual — sem integração automática com Correios/Melhor Envio/99 nesta fase.
      </p>

      <form
        onSubmit={handleCreate}
        className="mb-8 grid gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)] p-4 sm:grid-cols-4"
      >
        <select
          value={form.salesOrderId}
          onChange={(e) => setForm({ ...form, salesOrderId: e.target.value })}
          className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
        >
          <option value="">Sem pedido vinculado</option>
          {orders.map((o) => (
            <option key={o.id} value={o.id}>
              {o.customer?.name ?? o.id}
            </option>
          ))}
        </select>
        <select
          value={form.mode}
          onChange={(e) => setForm({ ...form, mode: e.target.value })}
          className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
        >
          {Object.entries(MODE_LABEL).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <input
          required
          placeholder="Endereço/destino"
          value={form.destination}
          onChange={(e) => setForm({ ...form, destination: e.target.value })}
          className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
        />
        <input
          type="number"
          min={0}
          placeholder="Custo (centavos)"
          value={form.costCents}
          onChange={(e) => setForm({ ...form, costCents: e.target.value })}
          className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
        />
        <button
          type="submit"
          disabled={busy}
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60 sm:col-span-4"
        >
          Registrar remessa
        </button>
        {error && <p className="text-xs text-red-400 sm:col-span-4">{error}</p>}
      </form>

      <div className="space-y-3">
        {shipments?.map((s) => (
          <div
            key={s.id}
            className="rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)] p-4"
          >
            <div className="mb-2 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white">
                  {s.salesOrder?.customer?.name ?? "Sem cliente"} — {MODE_LABEL[s.mode]}
                </p>
                <p className="text-xs text-slate-400">{s.destination}</p>
              </div>
              <span className="rounded-full bg-brand/20 px-2 py-0.5 text-xs font-medium text-brand">
                {STATUS_LABEL[s.status] ?? s.status}
              </span>
            </div>
            {s.costCents !== null && (
              <p className="mb-2 text-xs text-slate-400">Custo: {formatBRL(s.costCents)}</p>
            )}
            <div className="flex flex-wrap gap-2">
              {["LABEL_GENERATED", "IN_TRANSIT", "DELIVERED", "CANCELLED"].map((status) => (
                <button
                  key={status}
                  disabled={busy || s.status === status}
                  onClick={() => advance(s, status)}
                  className="rounded-md border border-[var(--color-border)] px-2 py-1 text-xs text-slate-300 hover:border-brand hover:text-brand disabled:opacity-40"
                >
                  {STATUS_LABEL[status]}
                </button>
              ))}
            </div>
          </div>
        ))}
        {shipments?.length === 0 && (
          <p className="text-sm text-slate-500">Nenhuma remessa registrada ainda.</p>
        )}
      </div>
    </DashboardShell>
  );
}
