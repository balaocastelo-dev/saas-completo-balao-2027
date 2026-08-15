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
      <h1 className="mb-1 text-2xl font-bold text-slate-900">
        Status dos serviços
      </h1>
      <p className="mb-6 text-sm text-slate-500">
        Painel de saúde do ambiente local — Marco 1 em construção.
      </p>
      <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
        {SERVICES.map((service) => (
          <li
            key={service.name}
            className="flex items-center justify-between px-4 py-3 text-sm"
          >
            <span className="text-slate-700">{service.name}</span>
            <span
              className={
                service.status === "ok"
                  ? "rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700"
                  : "rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700"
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
