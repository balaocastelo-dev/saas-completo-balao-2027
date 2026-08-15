"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { apiFetch } from "@/lib/api";

type Customer = {
  id: string;
  name: string;
  kind: string;
  document: string | null;
  email: string | null;
  phone: string | null;
};

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", document: "", email: "", phone: "" });

  async function load() {
    setCustomers(await apiFetch<Customer[]>("/sales/customers"));
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await apiFetch("/sales/customers", { method: "POST", body: JSON.stringify(form) });
      setForm({ name: "", document: "", email: "", phone: "" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardShell>
      <h1 className="mb-1 text-xl font-semibold text-white">Clientes</h1>
      <p className="mb-6 text-sm text-slate-400">Cadastro de pessoa física ou jurídica.</p>

      <form
        onSubmit={handleCreate}
        className="mb-8 grid gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)] p-4 sm:grid-cols-4"
      >
        <input
          required
          placeholder="Nome"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
        />
        <input
          placeholder="CPF/CNPJ"
          value={form.document}
          onChange={(e) => setForm({ ...form, document: e.target.value })}
          className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
        />
        <input
          placeholder="E-mail"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
        />
        <input
          placeholder="Telefone"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
        />
        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {saving ? "Salvando..." : "Cadastrar cliente"}
        </button>
        {error && <p className="text-xs text-red-400 sm:col-span-4">{error}</p>}
      </form>

      <div className="overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--color-border)] text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-2">Nome</th>
              <th className="px-4 py-2">Documento</th>
              <th className="px-4 py-2">Contato</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {customers?.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-2 text-slate-200">{c.name}</td>
                <td className="px-4 py-2 text-slate-400">{c.document ?? "—"}</td>
                <td className="px-4 py-2 text-slate-400">{c.email ?? c.phone ?? "—"}</td>
              </tr>
            ))}
            {customers?.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-6 text-center text-slate-500">
                  Nenhum cliente cadastrado ainda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
