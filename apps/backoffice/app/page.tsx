"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { API_URL } from "@/lib/api";

type ServiceStatus = { name: string; status: "ok" | "down"; detail?: string };
type HealthResponse = { status: "ok" | "degraded"; services: ServiceStatus[] };

export default function DashboardPage() {
  const [health, setHealth] = useState<HealthResponse | null>(null);

  useEffect(() => {
    fetch(`${API_URL}/health`)
      .then((res) => res.json())
      .then(setHealth)
      .catch(() => setHealth(null));
  }, []);

  return (
    <DashboardShell>
      <h1 className="mb-1 text-xl font-semibold text-white">
        Bem-vindo ao Backoffice
      </h1>
      <p className="mb-6 text-sm text-slate-400">
        Marco 1 — fundação local em construção. Dados fictícios.
      </p>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)] p-4">
          <p className="text-xs text-slate-400">Status geral</p>
          <p className="mt-1 text-lg font-semibold text-white">
            {health?.status === "ok" ? "Operacional" : "Aguardando infra"}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)] p-4">
          <p className="text-xs text-slate-400">Pedidos hoje (demo)</p>
          <p className="mt-1 text-lg font-semibold text-white">0</p>
        </div>
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)] p-4">
          <p className="text-xs text-slate-400">OS abertas (demo)</p>
          <p className="mt-1 text-lg font-semibold text-white">0</p>
        </div>
      </div>

      <div className="mt-6 rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)]">
        <p className="border-b border-[var(--color-border)] px-4 py-3 text-sm font-medium text-white">
          Status dos serviços
        </p>
        <ul className="divide-y divide-[var(--color-border)]">
          {(health?.services ?? [{ name: "API central", status: "down" as const }]).map(
            (service) => (
              <li
                key={service.name}
                className="flex items-center justify-between px-4 py-2.5 text-sm"
              >
                <span className="text-slate-300">{service.name}</span>
                <span
                  className={
                    service.status === "ok"
                      ? "rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs text-emerald-400"
                      : "rounded-full bg-amber-500/20 px-2 py-0.5 text-xs text-amber-400"
                  }
                >
                  {service.status === "ok" ? "operacional" : "indisponível"}
                </span>
              </li>
            )
          )}
        </ul>
      </div>
    </DashboardShell>
  );
}
