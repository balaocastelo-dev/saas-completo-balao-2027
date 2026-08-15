# Runbook — Docker Desktop não inicia

Durante a construção do Marco 1, o Docker Desktop (Windows) foi iniciado mas o
daemon não respondeu (`docker info` sem retorno) mesmo após ~30 minutos.

## Como verificar e destravar

1. Abra o Docker Desktop manualmente e veja se há algum diálogo pendente
   (aceitar termos, atualização do WSL2, pedido de reinício).
2. Se pedir atualização do WSL2: abra um terminal e rode `wsl --update`,
   depois reinicie o Docker Desktop.
3. Se ficar preso em "Starting...": `Configurações do Docker Desktop → Reset
   → Restart Docker Desktop` (não usar "Reset to factory defaults" sem
   necessidade — isso apaga volumes locais).
4. Confirme que a virtualização (VT-x/AMD-V) está habilitada na BIOS e que o
   recurso "Plataforma de Máquina Virtual" do Windows está ativo.
5. Depois que `docker info` responder normalmente, rode:

   ```bash
   docker compose up -d
   pnpm db:migrate
   pnpm db:seed
   ```

## Impacto enquanto isso não é resolvido

- Storefront, backoffice e API sobem normalmente sem banco.
- `/health` reporta o PostgreSQL como indisponível.
- Login no backoffice não funciona até o Postgres estar acessível e o seed
  ser executado.
