"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { apiFetch } from "@/lib/api";

type Supplier = { id: string; name: string; document: string | null; phone: string | null };

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", document: "", phone: "" });

  async function load() {
    setSuppliers(await apiFetch<Supplier[]>("/purchasing/suppliers"));
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await apiFetch("/purchasing/suppliers", { method: "POST", body: JSON.stringify(form) });
      setForm({ name: "", document: "", phone: "" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardShell>
      <h1 className="mb-1 text-xl font-semibold text-white">Fornecedores</h1>
      <p className="mb-6 text-sm text-slate-400">Cadastro para pedidos de compra.</p>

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
          placeholder="CNPJ"
          value={form.document}
          onChange={(e) => setForm({ ...form, document: e.target.value })}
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
          {saving ? "Salvando..." : "Cadastrar fornecedor"}
        </button>
        {error && <p className="text-xs text-red-400 sm:col-span-4">{error}</p>}
      </form>

      <div className="overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--color-border)] text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-2">Nome</th>
              <th className="px-4 py-2">Documento</th>
              <th className="px-4 py-2">Telefone</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {suppliers?.map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-2 text-slate-200">{s.name}</td>
                <td className="px-4 py-2 text-slate-400">{s.document ?? "—"}</td>
                <td className="px-4 py-2 text-slate-400">{s.phone ?? "—"}</td>
              </tr>
            ))}
            {suppliers?.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-6 text-center text-slate-500">
                  Nenhum fornecedor cadastrado ainda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
