"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { apiFetch } from "@/lib/api";

type Campaign = { id: string; name: string };
type ContentItem = {
  id: string;
  channel: string;
  caption: string;
  status: string;
  publishedUrl: string | null;
  campaign: { name: string } | null;
};

const STATUS_LABEL: Record<string, string> = {
  IDEA: "Ideia",
  DRAFT: "Rascunho",
  REVIEW: "Revisão",
  APPROVED: "Aprovado",
  SCHEDULED: "Agendado",
  PUBLISHED: "Publicado",
  ERROR: "Erro",
};

const STATUS_FLOW = ["IDEA", "DRAFT", "REVIEW", "APPROVED", "SCHEDULED", "PUBLISHED"];

export default function MarketingPage() {
  const [items, setItems] = useState<ContentItem[] | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [form, setForm] = useState({ channel: "INSTAGRAM", caption: "", campaignId: "" });
  const [linkDrafts, setLinkDrafts] = useState<Record<string, string>>({});

  async function load() {
    const [i, c] = await Promise.all([
      apiFetch<ContentItem[]>("/marketing/content-items"),
      apiFetch<Campaign[]>("/marketing/campaigns"),
    ]);
    setItems(i);
    setCampaigns(c);
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await apiFetch("/marketing/content-items", {
        method: "POST",
        body: JSON.stringify({
          channel: form.channel,
          caption: form.caption,
          campaignId: form.campaignId || undefined,
        }),
      });
      setForm({ channel: "INSTAGRAM", caption: "", campaignId: "" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setBusy(false);
    }
  }

  async function advance(item: ContentItem) {
    const idx = STATUS_FLOW.indexOf(item.status);
    const next = STATUS_FLOW[idx + 1];
    if (!next) return;
    setBusy(true);
    setError(null);
    try {
      await apiFetch(`/marketing/content-items/${item.id}/status`, {
        method: "POST",
        body: JSON.stringify({
          status: next,
          publishedUrl: next === "PUBLISHED" ? linkDrafts[item.id] : undefined,
        }),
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
      <h1 className="mb-1 text-xl font-semibold text-white">Calendário de conteúdo</h1>
      <p className="mb-6 text-sm text-slate-400">
        Modo manual — publicação acontece fora do sistema; o link é registrado aqui.
      </p>

      <form
        onSubmit={handleCreate}
        className="mb-8 grid gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)] p-4 sm:grid-cols-4"
      >
        <select
          value={form.channel}
          onChange={(e) => setForm({ ...form, channel: e.target.value })}
          className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
        >
          <option value="INSTAGRAM">Instagram</option>
          <option value="FACEBOOK">Facebook</option>
          <option value="TIKTOK">TikTok</option>
          <option value="YOUTUBE">YouTube</option>
          <option value="GOOGLE_BUSINESS">Google Meu Negócio</option>
          <option value="OTHER">Outro</option>
        </select>
        <input
          required
          placeholder="Legenda / ideia"
          value={form.caption}
          onChange={(e) => setForm({ ...form, caption: e.target.value })}
          className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white sm:col-span-2"
        />
        <select
          value={form.campaignId}
          onChange={(e) => setForm({ ...form, campaignId: e.target.value })}
          className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
        >
          <option value="">Sem campanha</option>
          {campaigns.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={busy}
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60 sm:col-span-4"
        >
          Adicionar ao calendário
        </button>
        {error && <p className="text-xs text-red-400 sm:col-span-4">{error}</p>}
      </form>

      <div className="space-y-3">
        {items?.map((item) => (
          <div
            key={item.id}
            className="rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)] p-4"
          >
            <div className="mb-2 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white">{item.caption}</p>
                <p className="text-xs text-slate-400">
                  {item.channel} {item.campaign && `· ${item.campaign.name}`}
                </p>
              </div>
              <span className="rounded-full bg-brand/20 px-2 py-0.5 text-xs font-medium text-brand">
                {STATUS_LABEL[item.status] ?? item.status}
              </span>
            </div>

            {item.status === "APPROVED" || item.status === "SCHEDULED" ? (
              <div className="mb-2 flex gap-2">
                <input
                  placeholder="Link publicado (ao marcar como Publicado)"
                  value={linkDrafts[item.id] ?? ""}
                  onChange={(e) =>
                    setLinkDrafts({ ...linkDrafts, [item.id]: e.target.value })
                  }
                  className="flex-1 rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
                />
              </div>
            ) : item.publishedUrl ? (
              <a
                href={item.publishedUrl}
                target="_blank"
                rel="noreferrer"
                className="mb-2 block text-xs text-brand hover:underline"
              >
                {item.publishedUrl}
              </a>
            ) : null}

            {STATUS_FLOW.indexOf(item.status) < STATUS_FLOW.length - 1 && (
              <button
                disabled={busy}
                onClick={() => advance(item)}
                className="rounded-md border border-brand px-3 py-1.5 text-xs text-brand hover:bg-brand/10 disabled:opacity-40"
              >
                Avançar para {STATUS_LABEL[STATUS_FLOW[STATUS_FLOW.indexOf(item.status) + 1]]}
              </button>
            )}
          </div>
        ))}
        {items?.length === 0 && (
          <p className="text-sm text-slate-500">Nenhum conteúdo no calendário ainda.</p>
        )}
      </div>
    </DashboardShell>
  );
}
