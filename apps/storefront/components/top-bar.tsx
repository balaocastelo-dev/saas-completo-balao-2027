export function TopBar() {
  return (
    <div className="hidden border-b border-panel-border bg-black/40 text-xs text-muted md:block">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-1.5">
        <div className="flex items-center gap-4">
          <span>Telefone: (19) 3255-1661</span>
          <span>WhatsApp: (19) 98751-0267 — Atendimento 24h</span>
          <span>Av. Anchieta, 789 — Cambuí, Campinas/SP</span>
        </div>
        <span>Seg–Sex 08h–18h | Sáb 08h–13h</span>
      </div>
    </div>
  );
}
