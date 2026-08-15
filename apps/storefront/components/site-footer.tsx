import Image from "next/image";

export function SiteFooter() {
  return (
    <footer className="border-t border-panel-border bg-black/40 py-10 text-sm text-muted">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:grid-cols-3">
        <div>
          <Image
            src="/logo.png"
            alt="Balão da Informática"
            width={140}
            height={43}
            className="mb-3 h-9 w-auto"
          />
          <p>Informática e assistência técnica em Campinas.</p>
        </div>
        <div>
          <p className="mb-2 font-semibold text-slate-200">Atendimento</p>
          <p>(19) 3255-1661</p>
          <p>WhatsApp (19) 98751-0267</p>
          <p>balaocastelo@balaodainformatica.com.br</p>
        </div>
        <div>
          <p className="mb-2 font-semibold text-slate-200">Loja física</p>
          <p>Av. Anchieta, 789 — Cambuí</p>
          <p>Campinas/SP — CEP 13015-101</p>
          <p>Seg–Sex 09h–18h | Sáb 09h–13h</p>
        </div>
      </div>
      <div className="mx-auto mt-8 max-w-6xl border-t border-panel-border px-4 pt-4 text-xs text-muted">
        <p>
          Razão Social: Balão da Informática Castelo — CNPJ 34.397.947/0001-08
        </p>
        <p className="mt-2 text-muted/70">
          Ambiente de desenvolvimento. Catálogo, preços e identidade visual
          são referências até a integração final com o catálogo oficial.
          Nenhum documento fiscal ou cobrança real é emitido aqui.
        </p>
      </div>
    </footer>
  );
}
