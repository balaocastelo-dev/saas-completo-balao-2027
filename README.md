# SaaS Balão da Informática Castelo

Sistema SaaS/ERP/CRM omnichannel para a **Balão da Informática Castelo**
(Campinas/SP), construído de forma incremental e auditável a partir do
[prompt mestre](docs/product/PROMPT_MESTRE_SAAS_BALAO.md) do produto.

> ⚠️ Projeto em construção contínua. Este README é atualizado a cada marco.
> Veja `docs/product/decision-log.md` para o histórico de decisões.

## Visão geral

O produto unifica loja virtual, vendas e estoque, compras, assistência
técnica, financeiro, CRM/WhatsApp, marketing e entregas em um único sistema
multiempresa (tenant/filial). Detalhes completos em
`docs/product/PROMPT_MESTRE_SAAS_BALAO.md`.

## Estrutura do monorepo

```text
apps/
  storefront/        loja pública (Next.js) — http://localhost:3007
  backoffice/         administração/ERP (Next.js) — http://localhost:3008
  seller-portal/      CRM e operação de vendedores — http://localhost:3009
  api/                 API central (NestJS) — http://localhost:3333
  worker/              filas, webhooks, jobs agendados
packages/
  ui/                  design system compartilhado
  database/            schema Prisma, migrations, seeds
  auth/                políticas e helpers de autenticação
  domain/              tipos e regras de domínio compartilhadas
  integrations/        contratos e adaptadores externos (mock + real)
  config/              lint, tsconfig, validação de ambiente
docs/
  adr/                 Architecture Decision Records
  product/             decision log, pré-requisitos, prompt mestre
  runbooks/
infra/
  docker/              docker-compose e configs de infraestrutura local
```

## Pré-requisitos e comandos

Veja [`docs/product/pre-requisitos.md`](docs/product/pre-requisitos.md).

```bash
pnpm setup
pnpm dev
```

## Status atual — Marcos 1 a 6 construídos, aguardando validação com banco real

- [x] **Marco 1 — Fundação**: monorepo, storefront com identidade visual real
      (logo e paleta de balao.info) — `:3007`, backoffice com login/dashboard
      — `:3008`, API (NestJS) com `/health` e sessão por cookie — `:3333`,
      RBAC (tenant/filial/usuários/perfis/permissões), auditoria.
- [x] **Marco 2 — Catálogo e estoque**: produtos/variantes/categorias/marcas,
      depósitos, movimentos de estoque imutáveis, números de série, lotes,
      inventário. Telas de produto e recebimento no backoffice.
- [x] **Marco 3 — Vendas**: orçamento → confirmado → pago (baixa de estoque
      com bloqueio de saldo negativo, gera contas a receber e comissão);
      carrinho e checkout manual/WhatsApp na loja.
- [x] **Marco 4 — Compras e financeiro**: pedido de compra → recebimento
      (gera entrada de estoque e conta a pagar), contas a pagar/receber com
      baixa de parcela.
- [x] **Marco 5 — Assistência técnica**: OS com diagnóstico, orçamento,
      consumo de peça com rastreio de serial (reutiliza o módulo de estoque).
- [x] **Marco 6 — CRM e comissão**: leads, funil de oportunidades, regras e
      lançamentos de comissão.
- [x] **Marco 7 — WhatsApp**: inbox multiatendente em modo `MOCK` (sandbox) —
      sem credenciais, nenhuma mensagem real é enviada.
- [x] **Marco 8 — Entregas**: remessas em modo manual (retirada/entrega
      local/envio nacional) com trilha de eventos de status.
- [x] **Marco 9 — Marketing (parcial)**: calendário de conteúdo em modo
      manual (idea → publicado). URA e OAuth de redes sociais **não
      iniciados** — dependem de Docker (Asterisk) e de um desenho dedicado
      de conexões/tokens (seção 24), respectivamente.
- [x] Docker Compose (PostgreSQL, Redis, MinIO, Mailpit) — **rodando e validado**
- [x] **Banco real conectado e testado ponta a ponta**: `prisma migrate dev` +
      seed aplicados contra Postgres real; login funcionando; jornada
      completa de venda (orçamento → pago) confirmada com baixa de estoque
      e geração automática de conta a receber. Causa do bloqueio anterior do
      Docker Desktop (arquivos de socket corrompidos) documentada em
      `docs/product/decision-log.md`.
- [ ] Testes automatizados
- [ ] Marco 10 (migração/homologação/produção) — não se aplica ainda.

Simplificações registradas em `docs/product/decision-log.md` e nos ADRs
(`docs/adr/`): orçamento e pedido de venda compartilham o mesmo registro;
checkout público usa handoff manual via WhatsApp em vez de criar
`SalesOrder` via API (exige desenho de autenticação de convidado); WhatsApp,
entregas e marketing nascem 100% manuais/mock, sem nenhuma credencial real
conectada.

## Licença e dados

Todos os dados de produtos, clientes e identidade visual neste estágio são
fictícios/placeholder até confirmação do proprietário. Nenhum documento
fiscal ou cobrança real é emitido neste ambiente.
