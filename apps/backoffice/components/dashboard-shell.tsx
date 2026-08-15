"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { API_URL } from "@/lib/api";

type Me = {
  id: string;
  name: string;
  email: string;
  roles: string[];
  permissions: string[];
};

const NAV_SECTIONS: Array<{
  title: string;
  items: Array<{ label: string; href?: string }>;
}> = [
  { title: "Visão geral", items: [{ label: "Dashboard", href: "/" }] },
  {
    title: "Vendas",
    items: [
      { label: "Pedidos", href: "/orders" },
      { label: "Clientes", href: "/customers" },
    ],
  },
  {
    title: "Estoque",
    items: [
      { label: "Produtos", href: "/products" },
      { label: "Movimentos" },
      { label: "Inventário" },
    ],
  },
  {
    title: "Compras",
    items: [
      { label: "Pedidos de compra", href: "/purchase-orders" },
      { label: "Fornecedores", href: "/suppliers" },
    ],
  },
  {
    title: "Assistência técnica",
    items: [{ label: "Ordens de serviço", href: "/service-orders" }],
  },
  {
    title: "Financeiro",
    items: [{ label: "Contas a pagar/receber", href: "/finance" }],
  },
  {
    title: "Entregas",
    items: [{ label: "Expedição e remessas", href: "/shipping" }],
  },
  {
    title: "Marketing",
    items: [{ label: "Calendário de conteúdo", href: "/marketing" }],
  },
  {
    title: "CRM",
    items: [
      { label: "Leads e oportunidades", href: "/crm" },
      { label: "WhatsApp (sandbox)", href: "/inbox" },
    ],
  },
  {
    title: "Administração",
    items: [{ label: "Usuários" }, { label: "Perfis" }, { label: "Auditoria" }],
  },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/api/v1/auth/me`, { credentials: "include" })
      .then((res) => {
        if (!res.ok) throw new Error("unauthenticated");
        return res.json();
      })
      .then(setMe)
      .catch(() => router.replace("/login"))
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-400">
        Carregando...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 shrink-0 border-r border-[var(--color-border)] bg-[var(--color-panel)] p-4">
        <Image
          src="/logo.png"
          alt="Balão da Informática"
          width={140}
          height={43}
          className="mb-6 h-9 w-auto"
        />
        <nav className="space-y-5">
          {NAV_SECTIONS.map((section) => (
            <div key={section.title}>
              <p className="mb-1 px-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                {section.title}
              </p>
              {section.items.map((item) => (
                <a
                  key={item.label}
                  href={item.href ?? "#"}
                  className="block rounded-md px-2 py-1.5 text-sm text-slate-300 hover:bg-white/5 hover:text-white"
                >
                  {item.label}
                </a>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      <div className="flex-1">
        <header className="flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-panel)] px-6 py-3">
          <span className="text-sm text-slate-400">
            Balão da Informática Castelo — Loja Matriz
          </span>
          {me && (
            <div className="flex items-center gap-3 text-sm">
              <span className="text-slate-300">{me.name}</span>
              <span className="rounded-full bg-brand/20 px-2 py-0.5 text-xs font-medium text-brand">
                {me.roles[0] ?? "usuário"}
              </span>
            </div>
          )}
        </header>
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
