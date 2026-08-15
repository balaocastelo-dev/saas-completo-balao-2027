# ADR 0003 — Entregas nascem em modo manual

## Status
Aceito

## Contexto
Seção 20 do prompt mestre exige que 99, Correios e Melhor Envio continuem
operáveis manualmente quando a API estiver indisponível, e proíbe
automatizar o app da 99 por engenharia reversa. Nenhuma credencial dessas
integrações foi fornecida nesta fase.

## Decisão
O Marco 8 implementa somente `ShipmentProviderKey.MANUAL`: o operador
registra destino, modo (retirada/entrega local/envio nacional), custo e
código de rastreio manualmente, e evolui o status através de eventos
(`ShipmentEvent`) copiados de fora do sistema. `MELHOR_ENVIO`, `CORREIOS` e
`NOVENTA_E_NOVE` ficam definidos no schema para não exigir migração quando
as credenciais forem fornecidas, mas não têm nenhuma chamada de API real.

## Consequências
- Nenhuma etiqueta é gerada nem cotação real é feita nesta fase.
- O modelo (`Shipment`, `ShipmentPackage`, `ShipmentEvent`) já suporta
  múltiplos volumes e uma trilha de eventos por remessa.
