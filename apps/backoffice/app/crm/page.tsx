"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { apiFetch } from "@/lib/api";
import { formatBRL } from "@/lib/format";

type Lead = { id: string; name: string; phone: string | null; source: string | null };
type Stage = { id: string; name: string };
type Pipeline = { id: string; name: string; stages: Stage[] };
type Opportunity = {
  id: string;
  title: string;
  valueCents: number | null;
  status: string;
  stage: { name: string };
  lead: { name: string } | null;
};
type CommissionRule = { id: string; name: string; basis: string; percent: string | null };

export default function CrmPage() {
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[] | null>(null);
  const [rules, setRules] = useState<CommissionRule[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [leadForm, setLeadForm] = useState({ name: "", phone: "", source: "WhatsApp" });
  const [oppForm, setOppForm] = useState({ title: "", valueCents: "", leadId: "" });
  const [ruleForm, setRuleForm] = useState({ name: "", percent: "" });

  async function load() {
    const [l, pl, o, r] = await Promise.all([
      apiFetch<Lead[]>("/crm/leads"),
      apiFetch<Pipeline[]>("/crm/pipelines"),
      apiFetch<Opportunity[]>("/crm/opportunities"),
      apiFetch<CommissionRule[]>("/crm/commission-rules"),
    ]);
    setLeads(l);
    let activePipelines = pl;
    if (activePipelines.length === 0) {
      const created = await apiFetch<Pipeline>("/crm/pipelines", {
        method: "POST",
        body: JSON.stringify({ name: "Varejo" }),
      });
      activePipelines = [created];
    }
    setPipelines(activePipelines);
    setOpportunities(o);
    setRules(r);
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  async function createLead(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await apiFetch("/crm/leads", { method: "POST", body: JSON.stringify(leadForm) });
      setLeadForm({ name: "", phone: "", source: "WhatsApp" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setBusy(false);
    }
  }

  async function createOpportunity(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const pipeline = pipelines[0];
      await apiFetch("/crm/opportunities", {
        method: "POST",
        body: JSON.stringify({
          pipelineId: pipeline.id,
          stageId: pipeline.stages[0].id,
          title: oppForm.title,
          leadId: oppForm.leadId || undefined,
          valueCents: oppForm.valueCents ? Number(oppForm.valueCents) : undefined,
        }),
      });
      setOppForm({ title: "", valueCents: "", leadId: "" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setBusy(false);
    }
  }

  async function createRule(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await apiFetch("/crm/commission-rules", {
        method: "POST",
        body: JSON.stringify({ name: ruleForm.name, percent: Number(ruleForm.percent) }),
      });
      setRuleForm({ name: "", percent: "" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setBusy(false);
    }
  }

  return (
    <DashboardShell>
      <h1 className="mb-1 text-xl font-semibold text-white">CRM e comissão</h1>
      <p className="mb-6 text-sm text-slate-400">Leads, funil de oportunidades e regras de comissão.</p>
      {error && <p className="mb-4 text-xs text-red-400">{error}</p>}

      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)] p-4">
          <p className="mb-3 text-sm font-medium text-white">Leads</p>
          <form onSubmit={createLead} className="mb-3 flex flex-wrap gap-2">
            <input
              required
              placeholder="Nome"
              value={leadForm.name}
              onChange={(e) => setLeadForm({ ...leadForm, name: e.target.value })}
              className="flex-1 rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
            />
            <input
              placeholder="Telefone"
              value={leadForm.phone}
              onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
              className="w-32 rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
            />
            <button
              disabled={busy}
              className="rounded-md bg-brand px-3 py-2 text-sm font-medium text-white hover:bg-brand-dark"
            >
              +
            </button>
          </form>
          <ul className="space-y-1 text-sm">
            {leads?.map((l) => (
              <li key={l.id} className="text-slate-300">
                {l.name} {l.phone && <span className="text-slate-500">· {l.phone}</span>}
              </li>
            ))}
            {leads?.length === 0 && <li className="text-slate-500">Nenhum lead ainda.</li>}
          </ul>
        </div>

        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)] p-4">
          <p className="mb-3 text-sm font-medium text-white">Oportunidades</p>
          <form onSubmit={createOpportunity} className="mb-3 flex flex-wrap gap-2">
            <input
              required
              placeholder="Título"
              value={oppForm.title}
              onChange={(e) => setOppForm({ ...oppForm, title: e.target.value })}
              className="flex-1 rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
            />
            <select
              value={oppForm.leadId}
              onChange={(e) => setOppForm({ ...oppForm, leadId: e.target.value })}
              className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
            >
              <option value="">Sem lead</option>
              {leads?.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
            <button
              disabled={busy || pipelines.length === 0}
              className="rounded-md bg-brand px-3 py-2 text-sm font-medium text-white hover:bg-brand-dark"
            >
              +
            </button>
          </form>
          <ul className="space-y-1 text-sm">
            {opportunities?.map((o) => (
              <li key={o.id} className="flex justify-between text-slate-300">
                <span>
                  {o.title} <span className="text-slate-500">· {o.stage.name}</span>
                </span>
                {o.valueCents !== null && <span>{formatBRL(o.valueCents)}</span>}
              </li>
            ))}
            {opportunities?.length === 0 && (
              <li className="text-slate-500">Nenhuma oportunidade ainda.</li>
            )}
          </ul>
        </div>
      </div>

      <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)] p-4">
        <p className="mb-3 text-sm font-medium text-white">Regras de comissão</p>
        <form onSubmit={createRule} className="mb-3 flex flex-wrap gap-2">
          <input
            required
            placeholder="Nome da regra"
            value={ruleForm.name}
            onChange={(e) => setRuleForm({ ...ruleForm, name: e.target.value })}
            className="flex-1 rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
          />
          <input
            required
            type="number"
            step="0.1"
            placeholder="% sobre faturamento"
            value={ruleForm.percent}
            onChange={(e) => setRuleForm({ ...ruleForm, percent: e.target.value })}
            className="w-40 rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
          />
          <button
            disabled={busy}
            className="rounded-md bg-brand px-3 py-2 text-sm font-medium text-white hover:bg-brand-dark"
          >
            Criar regra
          </button>
        </form>
        <ul className="space-y-1 text-sm">
          {rules?.map((r) => (
            <li key={r.id} className="text-slate-300">
              {r.name} — {r.percent ?? 0}% ({r.basis})
            </li>
          ))}
          {rules?.length === 0 && <li className="text-slate-500">Nenhuma regra ainda.</li>}
        </ul>
      </div>
    </DashboardShell>
  );
}
