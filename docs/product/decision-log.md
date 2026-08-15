# Decision Log

Registro de decisões aprovadas pelo proprietário ao longo dos marcos.

## 2026-08-15 — Início do Marco 1 (Fundação local)

- Stack confirmada conforme prompt mestre: pnpm workspaces + Turborepo, TypeScript
  strict, Next.js (storefront/backoffice/seller-portal), NestJS (api/worker),
  PostgreSQL, Redis, MinIO, Mailpit.
- Repositório remoto definido: `https://github.com/balaocastelo-dev/saas-completo-balao-2027`.
- Modo de trabalho solicitado pelo proprietário: construção contínua sem pausas a
  cada marco, com preview ao vivo em `http://localhost:3007` (storefront). Os
  demais gates de aprovação do prompt mestre continuam valendo para decisões de
  publicação, deploy e uso de dados reais.
- Identidade visual (logotipo, cores, fontes oficiais) ainda não fornecida —
  usando tokens de marca configuráveis (`--color-brand`) e paleta placeholder até
  confirmação.
- Nenhuma integração externa real foi ativada; chaves presentes em
  `super env.env` ficam documentadas como disponíveis, mas adaptadores nascem em
  modo mock/sandbox por padrão (princípio 10/11 do prompt mestre).
