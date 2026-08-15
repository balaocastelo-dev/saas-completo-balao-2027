# ADR 0002 — MessagingProvider (WhatsApp) nasce em modo MOCK

## Status
Aceito

## Contexto
Seção 17 do prompt mestre exige uma camada `MessagingProvider` com dois modos
possíveis em produção — Oficial (WhatsApp Business Cloud API) e QR Code (não
oficial, sob risco operacional aceito explicitamente pelo proprietário) — e
proíbe presumir que qualquer integração está liberada sem credenciais reais.

## Decisão
O Marco 7 implementa apenas o modo `MOCK`: mensagens de saída são registradas
como enviadas (`SENT`) sem tocar em nenhuma API externa, e o backoffice tem um
botão para simular uma resposta do cliente (mensagem `INBOUND`). Os modos
`OFFICIAL` e `QR_CODE` ficam definidos no schema (`InboxProviderMode`) mas sem
implementação — exigem, respectivamente, credenciais da Cloud API do
proprietário e aceite explícito por escrito do risco de automação não oficial
antes de qualquer código ser ligado a eles.

## Simplificação adicional
Diferente do `packages/integrations` sugerido na estrutura do monorepo
(seção 6), a interface `MessagingProvider` e sua implementação mock vivem
temporariamente em `apps/api/src/messaging` para acelerar o Marco 7. Migrar
para um pacote compartilhado quando o modo `OFFICIAL` for implementado (o
worker também vai precisar consumir webhooks da Cloud API).

## Consequências
- Nenhuma mensagem real de WhatsApp é enviada nesta fase.
- O modelo de dados (Inbox, Conversation, Message) já está pronto para os
  modos reais sem migração adicional.
