# ADR 0004 — Marketing/redes sociais nasce em modo manual (checklist)

## Status
Aceito

## Contexto
Seção 18 do prompt mestre permite explicitamente um "modo manual com
checklist e registro do link publicado" para marketing/redes sociais, e
proíbe presumir que qualquer API (Meta, Google, YouTube) está liberada sem
confirmar escopos e credenciamento atuais. Embora o `super env.env` do
proprietário contenha chaves de app (Meta, Google OAuth, TikTok, Twitter),
usá-las exige desenhar o fluxo de OAuth, criptografia/rotação de tokens e
telas de conexão (seção 24) — escopo maior que cabe em uma etapa própria.

URA/telefonia (seção 19) não foi iniciada nesta rodada: mesmo o "simulador
local" depende de um container Asterisk/FreeSWITCH via Docker Compose, que
está bloqueado nesta máquina (ver `docs/runbooks/docker-desktop.md`).

## Decisão
Implementar `Campaign` e `ContentItem` com fluxo idea → rascunho → revisão →
aprovado → agendado → publicado, sem nenhuma chamada a API de rede social.
Publicar significa: o responsável posta manualmente na plataforma e cola o
link em `publishedUrl` aqui. `SocialAccount`/OAuth, IvrFlow e VoiceCampaign
ficam para uma etapa dedicada.

## Consequências
- Nenhum token de rede social é armazenado nesta fase.
- Métricas de campanha (seção 22) não existem ainda — dependem da API real.
