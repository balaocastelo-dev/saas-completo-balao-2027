"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard-shell";
import { apiFetch } from "@/lib/api";

type Customer = { id: string; name: string };
type Equipment = { id: string; kind: string; brand: string | null; model: string | null; customerId: string };
type ServiceOrder = {
  id: string;
  status: string;
  reportedIssue: string;
  customer: { name: string };
  equipment: { kind: string; brand: string | null; model: string | null };
};

const STATUS_LABEL: Record<string, string> = {
  PRE_ATTENDANCE: "Pré-atendimento",
  RECEIVED: "Recebido",
  TRIAGE: "Triagem",
  DIAGNOSIS: "Diagnóstico",
  AWAITING_QUOTE: "Aguardando orçamento",
  QUOTE_SENT: "Orçamento enviado",
  APPROVED: "Aprovado",
  REJECTED: "Reprovado",
  AWAITING_PART: "Aguardando peça",
  IN_REPAIR: "Em reparo",
  TESTING: "Em testes",
  READY: "Pronto",
  DELIVERED: "Entregue",
  WARRANTY_RETURN: "Retorno de garantia",
};

export default function ServiceOrdersPage() {
  const [orders, setOrders] = useState<ServiceOrder[] | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [equipments, setEquipments] = useState<Equipment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [customerId, setCustomerId] = useState("");
  const [equipmentId, setEquipmentId] = useState("");
  const [issue, setIssue] = useState("");
  const [newEquipment, setNewEquipment] = useState({ kind: "Notebook", brand: "", model: "", serial: "" });

  async function load() {
    const [o, c, e] = await Promise.all([
      apiFetch<ServiceOrder[]>("/service-orders"),
      apiFetch<Customer[]>("/sales/customers"),
      apiFetch<Equipment[]>("/service-orders/equipments"),
    ]);
    setOrders(o);
    setCustomers(c);
    setEquipments(e);
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  async function handleAddEquipment() {
    if (!customerId) {
      setError("Selecione o cliente antes de cadastrar o equipamento.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const eq = await apiFetch<Equipment>("/service-orders/equipments", {
        method: "POST",
        body: JSON.stringify({ customerId, ...newEquipment }),
      });
      setEquipments([...equipments, eq]);
      setEquipmentId(eq.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setBusy(false);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!customerId || !equipmentId || !issue) {
      setError("Preencha cliente, equipamento e defeito relatado.");
      return;
    }
    setBusy(true);
    try {
      await apiFetch("/service-orders", {
        method: "POST",
        body: JSON.stringify({ customerId, equipmentId, reportedIssue: issue }),
      });
      setIssue("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setBusy(false);
    }
  }

  const equipmentsForCustomer = equipments.filter((e) => e.customerId === customerId);

  return (
    <DashboardShell>
      <h1 className="mb-1 text-xl font-semibold text-white">Ordens de serviço</h1>
      <p className="mb-6 text-sm text-slate-400">Assistência técnica com rastreio de peças.</p>

      <form
        onSubmit={handleCreate}
        className="mb-8 space-y-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)] p-4"
      >
        <div className="grid gap-2 sm:grid-cols-2">
          <select
            value={customerId}
            onChange={(e) => {
              setCustomerId(e.target.value);
              setEquipmentId("");
            }}
            className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
          >
            <option value="">Selecione o cliente</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={equipmentId}
            onChange={(e) => setEquipmentId(e.target.value)}
            className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
          >
            <option value="">Selecione o equipamento</option>
            {equipmentsForCustomer.map((eq) => (
              <option key={eq.id} value={eq.id}>
                {eq.kind} {eq.brand} {eq.model}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-2 rounded-md border border-dashed border-[var(--color-border)] p-3 sm:grid-cols-5">
          <input
            placeholder="Tipo (Notebook, PC...)"
            value={newEquipment.kind}
            onChange={(e) => setNewEquipment({ ...newEquipment, kind: e.target.value })}
            className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
          />
          <input
            placeholder="Marca"
            value={newEquipment.brand}
            onChange={(e) => setNewEquipment({ ...newEquipment, brand: e.target.value })}
            className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
          />
          <input
            placeholder="Modelo"
            value={newEquipment.model}
            onChange={(e) => setNewEquipment({ ...newEquipment, model: e.target.value })}
            className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
          />
          <input
            placeholder="Serial"
            value={newEquipment.serial}
            onChange={(e) => setNewEquipment({ ...newEquipment, serial: e.target.value })}
            className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
          />
          <button
            type="button"
            onClick={handleAddEquipment}
            disabled={busy}
            className="rounded-md border border-brand px-3 py-2 text-sm text-brand hover:bg-brand/10"
          >
            + Equipamento
          </button>
        </div>

        <textarea
          placeholder="Defeito relatado pelo cliente"
          value={issue}
          onChange={(e) => setIssue(e.target.value)}
          className="w-full rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
          rows={2}
        />

        <button
          type="submit"
          disabled={busy}
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {busy ? "Salvando..." : "Abrir ordem de serviço"}
        </button>
        {error && <p className="text-xs text-red-400">{error}</p>}
      </form>

      <div className="overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--color-border)] text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-2">Cliente</th>
              <th className="px-4 py-2">Equipamento</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {orders?.map((o) => (
              <tr key={o.id}>
                <td className="px-4 py-2 text-slate-200">{o.customer.name}</td>
                <td className="px-4 py-2 text-slate-400">
                  {o.equipment.kind} {o.equipment.brand}
                </td>
                <td className="px-4 py-2 text-slate-400">
                  {STATUS_LABEL[o.status] ?? o.status}
                </td>
                <td className="px-4 py-2 text-right">
                  <Link href={`/service-orders/${o.id}`} className="text-xs text-brand hover:underline">
                    Abrir
                  </Link>
                </td>
              </tr>
            ))}
            {orders?.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-slate-500">
                  Nenhuma OS ainda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
