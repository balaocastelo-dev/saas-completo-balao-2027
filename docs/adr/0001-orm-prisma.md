# ADR 0001 — ORM: Prisma

## Status
Aceito

## Contexto
O prompt mestre pede para justificar a escolha entre Prisma e Drizzle antes do
primeiro schema (seção 5).

## Decisão
Usar **Prisma** para o núcleo transacional (`packages/database`).

## Justificativa
- Migrations declarativas maduras (`prisma migrate dev`) com histórico
  versionado, adequadas ao princípio de migrações reproduzíveis (seção 26).
- Client tipado gerado automaticamente reduz erros manuais de mapeamento em
  um domínio com dezenas de entidades (seção 23).
- Ecossistema amplo de tooling (Prisma Studio, seed hooks) acelera o ciclo de
  desenvolvimento acompanhado exigido na seção 7.
- Suporte nativo a `Json`, enums e índices compostos cobre as necessidades do
  modelo de dados mínimo.

## Riscos e mitigação
- Migrations geradas podem exigir edição manual em alterações complexas
  (renomear coluna com dados existentes): revisar toda migration antes de
  aplicar em dados reais.
- Overhead de geração de client em cada alteração de schema: mitigado via
  `pnpm db:generate` no fluxo padrão de desenvolvimento.

## Alternativa considerada
Drizzle ORM — mais leve e com SQL mais explícito, mas maturidade de tooling
de migrations e comunidade menor no momento desta decisão. Pode ser
reavaliado em um ADR futuro se necessidades de performance ou controle fino
de SQL surgirem.
