const SERVICES = [
  { name: "Storefront (Next.js)", status: "ok" },
  { name: "API central", status: "pendente" },
  { name: "PostgreSQL", status: "pendente" },
  { name: "Redis", status: "pendente" },
  { name: "MinIO (arquivos)", status: "pendente" },
  { name: "Mailpit (e-mail local)", status: "pendente" },
];

export default function HealthPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-1 text-2xl font-bold text-white">
        Status dos serviços
      </h1>
      <p className="mb-6 text-sm text-muted">
        Painel de saúde do ambiente local — Marco 1 em construção.
      </p>
      <ul className="divide-y divide-panel-border rounded-lg border border-panel-border bg-panel">
        {SERVICES.map((service) => (
          <li
            key={service.name}
            className="flex items-center justify-between px-4 py-3 text-sm"
          >
            <span className="text-slate-200">{service.name}</span>
            <span
              className={
                service.status === "ok"
                  ? "rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs font-medium text-emerald-400"
                  : "rounded-full bg-amber-500/20 px-2 py-0.5 text-xs font-medium text-amber-400"
              }
            >
              {service.status === "ok" ? "operacional" : "aguardando infra"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
