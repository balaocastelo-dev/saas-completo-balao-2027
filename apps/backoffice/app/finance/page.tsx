"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { apiFetch } from "@/lib/api";
import { formatBRL } from "@/lib/format";

type Installment = { id: string; amountCents: number; paidAmountCents: number; status: string };
type Payable = {
  id: string;
  description: string;
  totalCents: number;
  dueDate: string;
  status: string;
  supplier: { name: string } | null;
  installments: Installment[];
};
type Receivable = {
  id: string;
  description: string;
  totalCents: number;
  dueDate: string;
  status: string;
  customer: { name: string } | null;
  installments: Installment[];
};
type Summary = { openPayableCents: number; openReceivableCents: number };

const STATUS_LABEL: Record<string, string> = {
  PLANNED: "Previsto",
  APPROVED: "Aprovado",
  PARTIALLY_PAID: "Pago parcial",
  PAID: "Pago",
  OVERDUE: "Vencido",
  RENEGOTIATED: "Renegociado",
  CANCELLED: "Cancelado",
};

export default function FinancePage() {
  const [payables, setPayables] = useState<Payable[] | null>(null);
  const [receivables, setReceivables] = useState<Receivable[] | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    const [p, r, s] = await Promise.all([
      apiFetch<Payable[]>("/finance/payables"),
      apiFetch<Receivable[]>("/finance/receivables"),
      apiFetch<Summary>("/finance/summary"),
    ]);
    setPayables(p);
    setReceivables(r);
    setSummary(s);
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  async function payInstallment(installment: Installment) {
    setBusy(true);
    setError(null);
    try {
      const remaining = installment.amountCents - installment.paidAmountCents;
      await apiFetch(`/finance/installments/${installment.id}/pay`, {
        method: "POST",
        body: JSON.stringify({ amountCents: remaining }),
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
      <h1 className="mb-1 text-xl font-semibold text-white">Financeiro</h1>
      <p className="mb-6 text-sm text-slate-400">Contas a pagar e a receber.</p>

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)] p-4">
          <p className="text-xs text-slate-400">Em aberto a pagar</p>
          <p className="mt-1 text-lg font-semibold text-white">
            {summary ? formatBRL(summary.openPayableCents) : "—"}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)] p-4">
          <p className="text-xs text-slate-400">Em aberto a receber</p>
          <p className="mt-1 text-lg font-semibold text-white">
            {summary ? formatBRL(summary.openReceivableCents) : "—"}
          </p>
        </div>
      </div>

      {error && <p className="mb-4 text-xs text-red-400">{error}</p>}

      <div className="mb-6 overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)]">
        <p className="border-b border-[var(--color-border)] px-4 py-3 text-sm font-medium text-white">
          Contas a pagar
        </p>
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--color-border)] text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-2">Descrição</th>
              <th className="px-4 py-2">Fornecedor</th>
              <th className="px-4 py-2">Total</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {payables?.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-2 text-slate-200">{p.description}</td>
                <td className="px-4 py-2 text-slate-400">{p.supplier?.name ?? "—"}</td>
                <td className="px-4 py-2 text-slate-200">{formatBRL(p.totalCents)}</td>
                <td className="px-4 py-2 text-slate-400">{STATUS_LABEL[p.status] ?? p.status}</td>
                <td className="px-4 py-2 text-right">
                  {p.status !== "PAID" && p.installments[0] && (
                    <button
                      disabled={busy}
                      onClick={() => payInstallment(p.installments[0])}
                      className="text-xs text-brand hover:underline"
                    >
                      Baixar
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {payables?.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                  Nenhuma conta a pagar.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)]">
        <p className="border-b border-[var(--color-border)] px-4 py-3 text-sm font-medium text-white">
          Contas a receber
        </p>
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--color-border)] text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-2">Descrição</th>
              <th className="px-4 py-2">Cliente</th>
              <th className="px-4 py-2">Total</th>
              <th className="px-4 py-2">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {receivables?.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-2 text-slate-200">{r.description}</td>
                <td className="px-4 py-2 text-slate-400">{r.customer?.name ?? "—"}</td>
                <td className="px-4 py-2 text-slate-200">{formatBRL(r.totalCents)}</td>
                <td className="px-4 py-2 text-slate-400">{STATUS_LABEL[r.status] ?? r.status}</td>
              </tr>
            ))}
            {receivables?.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-slate-500">
                  Nenhuma conta a receber.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
