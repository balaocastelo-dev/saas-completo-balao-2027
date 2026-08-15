"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { apiFetch } from "@/lib/api";

type Conversation = {
  id: string;
  contactName: string;
  contactPhone: string;
  status: string;
  customer: { name: string } | null;
};

type Message = {
  id: string;
  direction: "INBOUND" | "OUTBOUND";
  body: string;
  status: string;
  createdAt: string;
};

type ConversationDetail = Conversation & { messages: Message[] };

export default function InboxPage() {
  const [conversations, setConversations] = useState<Conversation[] | null>(null);
  const [active, setActive] = useState<ConversationDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState("");
  const [simulated, setSimulated] = useState("");

  const [newContact, setNewContact] = useState({ contactName: "", contactPhone: "" });

  async function loadConversations() {
    setConversations(await apiFetch<Conversation[]>("/messaging/conversations"));
  }

  async function openConversation(id: string) {
    setError(null);
    try {
      setActive(await apiFetch<ConversationDetail>(`/messaging/conversations/${id}`));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    }
  }

  useEffect(() => {
    loadConversations().catch((err) => setError(err.message));
  }, []);

  async function startConversation(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const conv = await apiFetch<Conversation>("/messaging/conversations", {
        method: "POST",
        body: JSON.stringify(newContact),
      });
      setNewContact({ contactName: "", contactPhone: "" });
      await loadConversations();
      await openConversation(conv.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setBusy(false);
    }
  }

  async function sendMessage() {
    if (!active || !draft.trim()) return;
    setBusy(true);
    try {
      await apiFetch(`/messaging/conversations/${active.id}/messages`, {
        method: "POST",
        body: JSON.stringify({ body: draft }),
      });
      setDraft("");
      await openConversation(active.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setBusy(false);
    }
  }

  async function sendSimulated() {
    if (!active || !simulated.trim()) return;
    setBusy(true);
    try {
      await apiFetch(`/messaging/conversations/${active.id}/simulate-inbound`, {
        method: "POST",
        body: JSON.stringify({ body: simulated }),
      });
      setSimulated("");
      await openConversation(active.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setBusy(false);
    }
  }

  return (
    <DashboardShell>
      <h1 className="mb-1 text-xl font-semibold text-white">WhatsApp (sandbox)</h1>
      <p className="mb-6 text-sm text-slate-400">
        Provider MOCK — nenhuma mensagem real é enviada. Use &quot;simular resposta do
        cliente&quot; para testar o fluxo de atendimento.
      </p>
      {error && <p className="mb-4 text-xs text-red-400">{error}</p>}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)] p-4 lg:col-span-1">
          <form onSubmit={startConversation} className="mb-4 space-y-2">
            <input
              required
              placeholder="Nome do contato"
              value={newContact.contactName}
              onChange={(e) => setNewContact({ ...newContact, contactName: e.target.value })}
              className="w-full rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
            />
            <input
              required
              placeholder="Telefone"
              value={newContact.contactPhone}
              onChange={(e) => setNewContact({ ...newContact, contactPhone: e.target.value })}
              className="w-full rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
            />
            <button
              disabled={busy}
              className="w-full rounded-md bg-brand py-2 text-sm font-medium text-white hover:bg-brand-dark"
            >
              Nova conversa
            </button>
          </form>

          <ul className="space-y-1">
            {conversations?.map((c) => (
              <li key={c.id}>
                <button
                  onClick={() => openConversation(c.id)}
                  className={`w-full rounded-md px-3 py-2 text-left text-sm ${
                    active?.id === c.id
                      ? "bg-brand/20 text-white"
                      : "text-slate-300 hover:bg-white/5"
                  }`}
                >
                  {c.contactName}
                  <span className="block text-xs text-slate-500">{c.contactPhone}</span>
                </button>
              </li>
            ))}
            {conversations?.length === 0 && (
              <li className="text-sm text-slate-500">Nenhuma conversa ainda.</li>
            )}
          </ul>
        </div>

        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)] p-4 lg:col-span-2">
          {!active ? (
            <p className="text-sm text-slate-500">Selecione ou crie uma conversa.</p>
          ) : (
            <>
              <p className="mb-3 text-sm font-medium text-white">
                {active.contactName} · {active.contactPhone}
              </p>
              <div className="mb-4 max-h-80 space-y-2 overflow-y-auto rounded-md border border-[var(--color-border)] p-3">
                {active.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`max-w-[75%] rounded-lg px-3 py-2 text-sm ${
                      m.direction === "OUTBOUND"
                        ? "ml-auto bg-brand text-white"
                        : "bg-white/10 text-slate-100"
                    }`}
                  >
                    {m.body}
                  </div>
                ))}
                {active.messages.length === 0 && (
                  <p className="text-sm text-slate-500">Sem mensagens ainda.</p>
                )}
              </div>

              <div className="mb-2 flex gap-2">
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Mensagem do atendente"
                  className="flex-1 rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
                />
                <button
                  disabled={busy}
                  onClick={sendMessage}
                  className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
                >
                  Enviar
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  value={simulated}
                  onChange={(e) => setSimulated(e.target.value)}
                  placeholder="Simular resposta do cliente (sandbox)"
                  className="flex-1 rounded-md border border-dashed border-[var(--color-border)] bg-black/20 px-3 py-2 text-sm text-white"
                />
                <button
                  disabled={busy}
                  onClick={sendSimulated}
                  className="rounded-md border border-brand px-4 py-2 text-sm text-brand hover:bg-brand/10"
                >
                  Simular
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
