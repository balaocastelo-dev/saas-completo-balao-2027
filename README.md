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

## Status atual — Marco 1 (fundação local)

- [x] Monorepo pnpm + Turborepo
- [x] Storefront com identidade visual real (logo e paleta de balao.info) — `:3007`
- [x] Backoffice inicial com login e dashboard — `:3008`
- [x] API central (NestJS) com `/health` e autenticação por sessão — `:3333`
- [x] Schema Prisma (tenant, filial, usuários, RBAC, auditoria) + seed demo
- [x] Docker Compose (PostgreSQL, Redis, MinIO, Mailpit) — arquivo pronto
- [ ] Docker Desktop não respondeu no ambiente local durante esta sessão; ver
      [`docs/runbooks/docker-desktop.md`](docs/runbooks/docker-desktop.md).
      Sem ele, login/seed ainda não podem ser validados de ponta a ponta.
- [ ] Testes automatizados (Marco 1)

## Licença e dados

Todos os dados de produtos, clientes e identidade visual neste estágio são
fictícios/placeholder até confirmação do proprietário. Nenhum documento
fiscal ou cobrança real é emitido neste ambiente.
