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

## 2026-08-15 — Identidade visual do storefront alinhada ao site atual

- Proprietário pediu que a home se pareça com `www.balao.info` e use o
  logotipo original.
- Logotipo oficial baixado de `https://www.balao.info/logo.png` (arquivo
  público do próprio site da empresa) e aplicado em `apps/storefront/public/logo.png`.
- Paleta extraída das variáveis CSS reais do site (`--home-accent: #e60012`,
  fundo escuro em gradiente `#060913 → #0b1324 → #121a2b`) e replicada como
  tokens de marca (`--color-brand`, `--color-bg`) no storefront.
- Estrutura da home (topo com telefone/WhatsApp/endereço, navegação por
  departamentos, hero, grade de departamentos, produtos em destaque, bloco de
  loja física) espelha a organização do site atual usando dados reais da
  empresa (endereço, telefone, horário, CNPJ). Catálogo de produtos
  permanece fictício até integração com o catálogo oficial.

## 2026-08-15 — Marco 2 iniciado (catálogo e estoque)

- Schema estendido com Category, Brand, Product, ProductVariant, PriceTable/
  Price, Warehouse, StockMovement, SerialNumber, Lot, InventoryCount
  (seção 23 do prompt mestre). Todo produto nasce com ao menos uma
  `ProductVariant` (unidade vendável/estocável).
- Estoque segue princípio de movimentos imutáveis (seção 10): saldo é sempre
  derivado da soma de `StockMovement`, nunca um campo de quantidade editado
  diretamente.
- API: módulos `catalog` (produtos/categorias/marcas) e `stock` (recebimento
  de compra, consumo de peça em OS, consulta de saldo e histórico de serial),
  ambos protegidos por `SessionGuard` com escopo por tenant.
- Backoffice: tela de produtos (listar/cadastrar) e detalhe do produto com
  recebimento de estoque e consulta de números de série.
- Seed populado com 6 produtos fictícios (2 serializados) já recebidos em
  estoque, para validar o gate do Marco 2 assim que o Postgres local estiver
  acessível (Docker Desktop ainda bloqueado nesta sessão).
