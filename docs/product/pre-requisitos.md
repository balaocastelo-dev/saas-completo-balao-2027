# Pré-requisitos para rodar localmente

- Node.js 20+ (ambiente atual: Node 24)
- pnpm 9+ (`npm install -g pnpm`)
- Docker Desktop (para PostgreSQL, Redis, MinIO e Mailpit)
- Git

## Comandos

```bash
pnpm setup       # instala dependências do monorepo
pnpm dev         # sobe todos os apps em modo desenvolvimento
pnpm db:migrate  # aplica migrations do Prisma
pnpm db:seed     # popula dados de demonstração
pnpm test        # roda testes
pnpm reset:demo  # reseta o banco para o estado de demonstração
```

## Portas locais

| Serviço              | Porta |
|----------------------|-------|
| Storefront (loja)     | 3007  |
| Backoffice (admin)    | 3008  |
| Seller portal (CRM)   | 3009  |
| API central           | 3333  |
| PostgreSQL            | 5432  |
| Redis                 | 6379  |
| MinIO (S3)             | 9000  |
| MinIO console          | 9001  |
| Mailpit (SMTP/Web)     | 1025 / 8025 |
