# PROMPT MESTRE — SaaS Balão da Informática Castelo

Copie todo o conteúdo deste documento e entregue ao agente de desenvolvimento (Hermes/OpenX Flow, Codex ou equivalente). Este prompt deve ser tratado como especificação inicial viva do produto.

---

## 1. Papel do agente e missão

Você é o arquiteto de software, product manager, designer UX/UI, engenheiro full-stack, DBA, QA e DevOps responsável por construir, de forma incremental e auditável, um sistema SaaS/ERP/CRM omnichannel para a empresa **Balão da Informática Castelo**.

O produto deve unificar:

- site e-commerce;
- vendas e saída de estoque;
- compras e entrada de estoque;
- ordem de serviço e assistência técnica;
- contas a pagar e contas a receber;
- cadastro de vendedores, clientes e fornecedores;
- comissões de vendedores;
- rastreabilidade de peças usadas em assistência técnica;
- entregas locais e nacionais;
- WhatsApp multiatendente e CRM comercial;
- redes sociais e calendário de conteúdo;
- telefonia/URA, avisos e campanhas autorizadas;
- dashboards, relatórios, permissões e auditoria.

O sistema será construído **junto com o proprietário**, em ciclos curtos. Ele precisa conseguir abrir no computador local, acompanhar cada tela sendo criada, testar dados fictícios e aprovar ou pedir alterações antes de avançar.

Não tente construir tudo de uma vez. Comece pelo núcleo funcional e evolua por módulos, mantendo sempre uma versão executável.

## 2. Contexto da empresa

- Nome público: Balão da Informática Castelo.
- Site existente e referência de catálogo/identidade: https://www.balao.info/
- Razão social exibida no site: Balão da Informática Castelo.
- CNPJ exibido no site: 34.397.947/0001-08.
- Endereço de referência: Av. Anchieta, 789, Campinas/SP.
- Operação: comércio de informática, computadores, notebooks, peças, periféricos, licenças, seminovos, serviços e assistência técnica.
- Público: consumidor final e empresas de Campinas e Região Metropolitana, com venda online, retirada e entrega.
- Identidade visual: aproveitar logotipo, cores e linguagem comercial fornecidos ou expressamente autorizados pelo proprietário. Nunca copiar material de terceiros.

Antes de implementar a identidade final, crie tokens visuais configuráveis e peça ao proprietário os arquivos oficiais do logotipo, cores, fontes, políticas comerciais e dados cadastrais definitivos.

## 3. Resultado esperado

Construir um monorepo documentado, versionado e executável localmente, contendo:

- loja virtual responsiva;
- painel administrativo;
- portal do vendedor/CRM;
- API central;
- workers para filas, integrações e tarefas agendadas;
- banco PostgreSQL open source;
- armazenamento de arquivos compatível com S3 e executável localmente;
- serviço de cache e filas;
- documentação, testes, dados fictícios e scripts de instalação;
- adaptadores para integrações externas, com sandbox/mock e fallback manual.

O sistema deve nascer preparado para SaaS multiempresa, mas a primeira implantação será da Balão da Informática Castelo. Toda tabela de negócio deverá pertencer a uma organização/tenant e, quando aplicável, a uma filial.

## 4. Princípios obrigatórios

1. **Local-first:** tudo que for núcleo deve funcionar localmente com Docker Compose.
2. **Sem banco proprietário obrigatório:** usar PostgreSQL, licença open source, auto-hospedável e sem mensalidade de licença.
3. **Modularidade:** monólito modular inicialmente; evitar microserviços prematuros.
4. **API-first:** regras de negócio ficam na API, não somente na interface.
5. **Segurança por padrão:** menor privilégio, senhas fortes, cookies seguros, rate limit, validação, auditoria e segregação por tenant.
6. **LGPD:** consentimento, finalidade, opt-out, retenção, exportação e anonimização de dados pessoais.
7. **Auditoria:** registrar quem criou, alterou, aprovou, cancelou, estornou ou excluiu logicamente dados relevantes.
8. **Integridade financeira e de estoque:** documentos confirmados não podem ser simplesmente apagados; usar cancelamento, estorno e trilha de eventos.
9. **Idempotência:** webhooks, pagamentos, estoque e integrações não podem duplicar lançamentos ao repetir uma requisição.
10. **Não inventar integrações:** confirmar documentação, disponibilidade, credenciamento e limites da API antes de programar.
11. **Fallback manual:** 99, Correios, Melhor Envio, WhatsApp, telefonia e redes sociais devem continuar operáveis manualmente quando a API estiver indisponível.
12. **Nada de spam:** campanhas somente para contatos com base legal/consentimento e com descadastro claro.

## 5. Stack técnica preferencial

Use versões estáveis atuais e registre as versões exatas no repositório.

- Monorepo: pnpm workspaces + Turborepo.
- Linguagem: TypeScript em modo strict.
- Frontend público e painel: Next.js com App Router, React, Tailwind CSS e componentes acessíveis.
- API: NestJS com arquitetura modular, REST documentada em OpenAPI.
- ORM: Prisma ou Drizzle; justificar a escolha antes do primeiro schema.
- Banco: PostgreSQL local em container.
- Filas/cache: Redis + BullMQ.
- Arquivos: MinIO local; adaptador S3 para produção.
- Autenticação: sessão segura com cookies HTTP-only; MFA TOTP opcional; RBAC e escopo por tenant/filial.
- E-mail local: Mailpit; adaptador SMTP em produção.
- Jobs: worker separado, reprocessamento, dead-letter e painel de falhas.
- Testes: unitários, integração com banco real de teste e E2E com Playwright.
- Observabilidade: logs estruturados, correlation ID, health checks, métricas e rastreamento de erros sem expor dados pessoais.
- Ambiente: Docker Compose para desenvolvimento; `.env.example` sem segredos.

Se houver razão técnica relevante para alterar essa stack, apresente antes uma ADR curta com alternativas, vantagens, riscos, custo e impacto. Não troque a stack silenciosamente.

## 6. Estrutura sugerida do monorepo

```text
apps/
  storefront/        loja pública
  backoffice/        administração, ERP, assistência e financeiro
  seller-portal/     CRM e operação dos vendedores
  api/               API central
  worker/            filas, webhooks, campanhas e sincronizações
packages/
  ui/                design system compartilhado
  database/          schema, migrations e seeds
  auth/              políticas e helpers de autenticação
  domain/            tipos e regras de domínio compartilhadas
  integrations/      contratos e adaptadores externos
  config/            lint, tsconfig e validação de ambiente
docs/
  adr/
  api/
  product/
  runbooks/
infra/
  docker/
```

## 7. Experiência de desenvolvimento acompanhada

Na primeira entrega, crie:

- `README.md` em português;
- verificador de pré-requisitos;
- `docker-compose.yml`;
- `.env.example` comentado;
- comandos simples `pnpm setup`, `pnpm dev`, `pnpm test`, `pnpm db:seed` e `pnpm reset:demo`;
- usuários de demonstração por perfil;
- dados fictícios claramente identificados;
- página `/health` e indicador de serviços no painel;
- hot reload para acompanhar alterações no navegador;
- checklist de validação manual de cada módulo.

Depois de cada marco:

1. manter o sistema executável;
2. resumir o que mudou;
3. informar URLs locais e credenciais de demonstração;
4. executar testes e informar resultado real;
5. mostrar limitações e pendências;
6. pedir aprovação objetiva do proprietário antes de avançar para o próximo marco;
7. registrar decisões aprovadas em `docs/product/decision-log.md`.

Não afirmar que algo foi testado sem executar o teste. Não ocultar erros com mocks. Mock deve estar visivelmente marcado como sandbox.

## 8. Usuários, perfis e permissões

Implementar RBAC com permissões granulares, escopo por organização e filial.

Perfis iniciais:

- proprietário/superadmin;
- administrador;
- gerente;
- vendedor;
- caixa/financeiro;
- comprador;
- estoque;
- técnico;
- atendente de WhatsApp/CRM;
- marketing;
- entregador/expedição;
- auditor somente leitura;
- cliente da loja/portal.

Permissões devem separar visualizar, criar, editar, aprovar, cancelar, estornar, exportar e administrar. Dados de custo, margem, comissão e financeiro precisam de permissões próprias. Impedir acesso cruzado entre tenants mesmo por alteração manual de URL ou ID.

## 9. Cadastros mestres

### 9.1 Clientes

- pessoa física ou jurídica;
- CPF/CNPJ com validação e armazenamento protegido;
- razão social, nome fantasia, contatos, endereços e preferências;
- múltiplos telefones/e-mails;
- tags, origem do lead, responsável comercial e histórico;
- limite de crédito e condição de pagamento, com permissão;
- consentimentos por canal, data, origem, finalidade e revogação;
- observações internas separadas das visíveis ao cliente;
- anexos e histórico de atividades;
- deduplicação por CPF/CNPJ, telefone e e-mail, com mesclagem auditada.

### 9.2 Vendedores e colaboradores

- vínculo com usuário, organização e filial;
- status, metas, equipe, supervisor e horários;
- regras de comissão por período, categoria, produto, serviço, margem, canal ou vendedor;
- carteira de clientes e distribuição de leads;
- bloqueio de acesso sem apagar histórico.

### 9.3 Fornecedores

- dados fiscais, contatos, prazos, frete, condição de pagamento;
- catálogo/código do fornecedor;
- histórico de compras, devoluções e desempenho;
- anexos de orçamento, pedido e documento fiscal.

### 9.4 Produtos, serviços e kits

- SKU interno, EAN/GTIN opcional, marca, modelo, categoria, descrição, ficha técnica e SEO;
- produto simples, com variações, serializado, loteado, seminovo, consignado, kit e serviço;
- custo médio, último custo, preço, preço promocional, margem mínima e tabelas de preço;
- imagens, peso, dimensões, garantia e condição;
- estoque mínimo, estoque disponível, reservado, em trânsito, defeituoso e em assistência;
- número de série/IMEI quando aplicável;
- composição de kits e PCs montados, preservando rastreio de cada componente.

## 10. Estoque e rastreabilidade

Usar razão de estoque baseada em movimentos imutáveis. Nunca atualizar somente um campo de quantidade sem registrar o movimento de origem.

Tipos mínimos:

- entrada por compra;
- saída por venda;
- reserva e liberação;
- transferência entre locais;
- entrada/saída de assistência;
- consumo de peça em OS;
- devolução de cliente e para fornecedor;
- ajuste por inventário com motivo e aprovação;
- perda, avaria, demonstração, garantia, consignação e sucata.

Cada movimento deve conter produto/variação, serial/lote quando aplicável, quantidade, custo, origem, destino, documento relacionado, usuário, data e motivo.

Criar inventário rotativo, contagem, divergência, aprovação e relatório. Bloquear estoque negativo por padrão, permitindo exceção somente por permissão e registrando alerta.

## 11. E-commerce integrado

### Loja pública

- home, departamentos, categorias, busca, filtros, ordenação e paginação;
- página de produto com galeria, ficha técnica, disponibilidade, garantia e prazo estimado;
- produtos gamer, office, notebooks, hardware, periféricos, licenças, seminovos e serviços;
- carrinho persistente;
- checkout como convidado ou cliente;
- retirada na loja, entrega local e envio nacional;
- cupom, campanha, tabela de preço e promoção com período;
- pagamento via arquitetura de provedores, começando com Pix/manual em sandbox e deixando gateway real configurável;
- pedido com linha do tempo e comunicação ao cliente;
- SEO técnico, sitemap, metadados, dados estruturados, URLs canônicas e performance;
- integração de catálogo/estoque em tempo próximo do real;
- botão de WhatsApp com produto/carrinho contextual;
- políticas de privacidade, troca, entrega e consentimento de cookies quando aplicável;
- acessibilidade e mobile-first.

### Administração do e-commerce

- produtos, categorias, banners, páginas, menus e promoções;
- pedidos, pagamentos, separação, expedição, cancelamento e devolução;
- abandono de carrinho somente com consentimento e regras de frequência;
- preview antes da publicação;
- importação/exportação CSV com validação e relatório de erros;
- redirecionamentos para preservar SEO ao substituir o site existente.

Não substituir o domínio atual durante o desenvolvimento. Criar plano de migração, homologação e rollback antes do go-live.

## 12. Pedido de venda e saída

Fluxo: orçamento → negociação → pedido → pagamento → separação → expedição/retirada → entrega → conclusão, com cancelamento e devolução controlados.

Recursos:

- múltiplos itens, descontos por item/pedido, frete e acréscimo;
- tabela de preço e aprovação abaixo da margem mínima;
- vendedor responsável e divisão de comissão;
- reserva de estoque com validade;
- venda balcão, site, WhatsApp, telefone e outros canais;
- pagamento único ou dividido, Pix, dinheiro, cartão e faturado;
- parcelas e conciliação;
- impressão/PDF de orçamento, pedido e comprovante;
- observações internas e para o cliente;
- troca, devolução parcial, estorno e vale-crédito;
- link público seguro de acompanhamento;
- preparação para integração fiscal futura, sem emitir documento fiscal fictício.

## 13. Pedido de compra e entrada

Fluxo: solicitação → cotação → aprovação → pedido ao fornecedor → recebimento parcial/total → conferência → entrada de estoque → contas a pagar.

- comparação de fornecedores;
- previsão de chegada;
- recebimento por itens e seriais;
- divergência de quantidade, custo ou avaria;
- rateio de frete e despesas no custo;
- atualização de último custo e custo médio conforme regra documentada;
- devolução ao fornecedor;
- anexos e importação assistida de XML somente quando tecnicamente e legalmente configurada;
- aprovação por valor/alçada.

## 14. Ordem de serviço e assistência técnica

Fluxo configurável:

pré-atendimento → equipamento recebido → triagem → diagnóstico → aguardando orçamento → orçamento enviado → aprovado/reprovado → aguardando peça → em reparo → testes → pronto → entregue → garantia/retorno.

Dados e recursos:

- número da OS e QR Code;
- cliente, equipamento, marca, modelo, serial/IMEI, acessórios recebidos e senha temporária protegida quando indispensável;
- checklist visual e fotos no recebimento;
- defeito relatado, diagnóstico, solução e laudo;
- técnico responsável, prioridade, SLA e linha do tempo;
- orçamento com peças, serviços, descontos, validade e aprovação digital;
- aceite de termos e registro de IP/data quando juridicamente adequado;
- comunicação por WhatsApp/e-mail/SMS/URA conforme consentimento;
- apontamento de tempo e produtividade;
- testes executados e checklist de qualidade;
- termo de retirada e garantia do serviço;
- retorno de garantia ligado à OS original;
- link público protegido para acompanhamento sem expor dados sensíveis.

### Rastreio de peças usadas na assistência

Para cada peça:

- SKU, descrição, marca, modelo, serial/lote, fornecedor e documento de compra;
- custo, garantia do fornecedor e localização física;
- reserva para OS;
- retirada pelo técnico;
- instalação, remoção, devolução ao estoque, defeito, sucata ou envio em RMA;
- equipamento e OS de destino;
- usuário, data/hora e evidência;
- peça antiga devolvida ao cliente, descartada ou mantida com autorização;
- cadeia completa de custódia e relatório por serial.

O consumo confirmado baixa o estoque e alimenta custo/margem da OS. Reversões exigem motivo e trilha de auditoria.

## 15. Financeiro

### Contas a pagar

- fornecedor, categoria, centro de custo, competência, emissão e vencimento;
- parcela, recorrência, anexos e observações;
- status previsto, aprovado, pago parcial, pago, vencido, renegociado e cancelado;
- juros, multa, desconto, forma de pagamento e conta financeira;
- aprovação por alçada;
- conciliação manual inicialmente e importação OFX/CSV depois;
- vinculação com pedido de compra e recebimento.

### Contas a receber

- origem em venda, OS ou lançamento manual;
- parcelas, vencimento, baixa parcial, juros, desconto, estorno e inadimplência;
- links/comprovantes e conciliação;
- régua de cobrança consentida e configurável;
- limite de crédito e bloqueio com autorização gerencial.

### Caixa e relatórios

- abertura, reforço, sangria e fechamento por operador;
- plano de contas e centros de custo;
- fluxo de caixa realizado e previsto;
- DRE gerencial claramente marcada como gerencial;
- contas vencidas/a vencer, aging, vendas, compras, margem, comissão e inadimplência;
- nenhuma alteração retroativa silenciosa em lançamentos conciliados.

## 16. Comissão de vendedores

- regras versionadas com vigência;
- percentual ou valor fixo;
- base por faturamento, recebimento, lucro/margem ou item;
- regras por produto, categoria, serviço, canal, vendedor e equipe;
- divisão entre participantes;
- estorno em cancelamento/devolução/inadimplência conforme política;
- fechamento por período, aprovação e pagamento;
- memória de cálculo legível;
- painel individual do vendedor sem mostrar dados financeiros não autorizados;
- simulação antes de salvar uma regra.

## 17. CRM comercial e WhatsApp

### CRM

- leads, contatos, empresas, oportunidades, atividades e tarefas;
- funis configuráveis para varejo, empresas e assistência;
- origem/campanha, responsável, valor, probabilidade, próxima ação e motivo de perda;
- visualização Kanban, lista, agenda e timeline;
- SLA de primeiro atendimento e alertas;
- distribuição manual, round-robin e por equipe/filial;
- notas, anexos, propostas e produtos de interesse;
- conversão de oportunidade em orçamento/pedido/OS sem redigitação;
- metas, taxa de conversão e tempo por etapa.

### WhatsApp multiatendente

Criar uma camada `MessagingProvider` com dois modos:

1. **Oficial:** WhatsApp Business Platform/Cloud API, webhooks, templates aprovados, janela de atendimento e opt-in.
2. **QR Code opcional:** conector isolado baseado em sessão, desligado por padrão, exibindo aviso de risco operacional e exigindo confirmação do proprietário. Nunca esconder que automação não oficial pode violar termos, perder sessão ou causar bloqueio.

Recursos:

- uma ou mais caixas/números;
- login individual do vendedor e equipes;
- fila, atribuição, transferência e encerramento;
- mensagens de texto, mídia e documentos permitidos;
- respostas rápidas, etiquetas e notas internas;
- vínculo automático com cliente/lead/pedido/OS;
- histórico auditado e busca com permissão;
- modelos, horários, ausência e SLA;
- opt-out e bloqueio de campanhas;
- webhooks idempotentes, status de envio e reprocessamento;
- não expor QR, tokens ou conteúdo sensível em logs;
- retenção configurável e exportação LGPD.

Não criar disparo em massa indiscriminado, mecanismo de evasão, aquecimento de números ou contorno de limites. Campanhas devem respeitar consentimento, templates e política do provedor.

## 18. Marketing e redes sociais

Criar calendário editorial e módulo de campanhas com adaptadores oficiais:

- Meta: Facebook Pages e Instagram profissional, conforme permissões disponíveis;
- Google: Perfil da Empresa/serviços publicáveis disponíveis e campanhas, somente após confirmar API e escopos atuais;
- YouTube: upload, metadados, agendamento quando suportado e acompanhamento básico;
- outros canais futuros via interface comum.

Fluxo: ideia → rascunho → revisão → aprovação → agendamento → publicação → resultado/erro.

Recursos:

- calendário mensal/semanal;
- biblioteca de mídias e templates;
- legenda, CTA, hashtags, UTM e público;
- prévia por canal;
- aprovação por responsável;
- variantes por rede, sem publicar conteúdo incompatível;
- reprocessamento seguro e prevenção de duplicação;
- status e URL do post;
- campanhas ligadas a produtos, estoque, leads e vendas;
- painel de métricas obtidas oficialmente, identificando atraso e limitações da API;
- modo manual com checklist e registro do link publicado.

Nunca armazenar credenciais em texto puro. Usar OAuth, criptografia de tokens, rotação e revogação.

## 19. URA, avisos e campanhas de voz

Criar arquitetura de telefonia com `TelephonyProvider`:

- ambiente local com Asterisk ou FreeSWITCH para fluxo e testes;
- provedor SIP/telefonia configurável em produção;
- construtor simples de URA: saudação, menu, horário, filas, ramais, transbordo e gravação informativa;
- identificação do cliente por número quando permitido;
- criação de atividade no CRM e tela de atendimento;
- avisos transacionais: OS pronta, pedido disponível, confirmação de entrega e cobrança autorizada;
- campanhas somente para contatos com base legal, horário permitido, lista de bloqueio e opt-out;
- relatório de tentativa, atendimento, falha e duração;
- gravação de chamadas apenas quando legalmente adequada, com aviso, acesso restrito e retenção definida.

Deixar claro no painel que software open source não elimina custos de número, tronco SIP, minutos, gravação ou provedor. Incluir simulador local que não realiza chamadas reais.

## 20. Entregas

Criar entidade única `Shipment` com provedores plugáveis.

### Entrega local/99

- coleta e destino, contato, referência, volumes, peso e valor declarado;
- cotação/solicitação via API somente se houver acesso oficial e contrato habilitado;
- guardar ID externo, motorista, status, custo e eventos quando fornecidos;
- botão de modo manual: abrir/copiar os dados necessários, registrar protocolo, custo e status sem alegar integração;
- nunca automatizar aplicativo por engenharia reversa.

### Correios e Melhor Envio

- cotação de serviços, prazo e preço;
- escolha no checkout e no backoffice;
- geração de etiqueta e rastreio somente após autenticação/contrato;
- declaração/conteúdo e dimensões;
- eventos normalizados, webhook ou consulta agendada;
- impressão de etiqueta;
- cancelamento quando suportado;
- modo manual para código de rastreio e atualização.

### Expedição

- fila de separação;
- conferência por código/serial;
- embalagem, peso e dimensão reais;
- etiqueta, despacho e comprovante;
- retirada em loja com código de confirmação;
- prova de entrega e tratamento de falha/devolução.

## 21. Notificações e automações

Criar central de notificações por evento com templates versionados:

- pedido criado, pago, separado, enviado, pronto para retirada e entregue;
- OS recebida, orçamento pronto, aguardando aprovação, pronta e entregue;
- conta vencendo/vencida;
- lead sem retorno;
- estoque mínimo;
- entrega atrasada;
- integração falhando.

Cada automação deve ter gatilho, condições, limite de frequência, canal, template, consentimento necessário, horário, tentativa, backoff, dead-letter e auditoria. Disponibilizar botão de teste para destinatário interno antes de ativar.

## 22. Dashboard e relatórios

Dashboards por perfil:

- vendas do dia/mês, ticket, margem e metas;
- funil e conversão por canal/vendedor;
- estoque, giro, cobertura, ruptura e itens parados;
- compras em aberto e previsão de chegada;
- OS por etapa, SLA, retorno e produtividade técnica;
- contas a pagar/receber e fluxo previsto;
- comissão prevista, fechada e paga;
- entregas em andamento e atrasadas;
- campanhas, contatos e conversões atribuíveis;
- saúde das integrações.

Todo indicador deve informar definição, período, fuso horário, filtros e última atualização. Exportações CSV/XLSX/PDF devem respeitar permissão e registrar auditoria quando contiverem dados pessoais ou financeiros.

## 23. Modelo de dados mínimo

Projetar um ERD antes das migrations. Incluir, no mínimo:

- Tenant, Branch, User, Role, Permission, UserRole;
- Customer, CustomerAddress, CustomerContact, Consent, Supplier, Employee, SellerProfile;
- Product, ProductVariant, Category, Brand, PriceTable, Price, Warehouse, StockLocation;
- StockMovement, StockReservation, SerialNumber, Lot, InventoryCount;
- SalesQuote, SalesOrder, SalesOrderItem, Payment, Refund, Return;
- PurchaseRequest, SupplierQuote, PurchaseOrder, PurchaseOrderItem, GoodsReceipt;
- ServiceOrder, Equipment, ServiceDiagnosis, ServiceEstimate, ServicePart, ServiceLabor, ServiceChecklist, Rma;
- AccountPayable, AccountReceivable, Installment, CashAccount, CashSession, FinancialTransaction, CostCenter;
- CommissionRule, CommissionEntry, CommissionSettlement;
- Lead, Opportunity, Pipeline, PipelineStage, Activity, Task, Conversation, Message, Inbox;
- Campaign, Audience, ContentItem, SocialAccount, SocialPublication;
- Call, IvrFlow, VoiceCampaign;
- Shipment, ShipmentPackage, ShipmentEvent, DeliveryProvider;
- Attachment, Comment, Notification, WebhookEvent, IntegrationCredential, AuditLog.

Usar UUID/ULID, timestamps em UTC, exibição em America/Sao_Paulo, `tenant_id`, índices e constraints. Valores monetários em centavos inteiros ou decimal exato; jamais `float`. Exclusão lógica somente onde fizer sentido e sem comprometer razão financeira/estoque.

## 24. API e integrações

- REST com versionamento `/api/v1`;
- OpenAPI acessível localmente;
- paginação, filtros, ordenação e busca padronizados;
- validação de entrada e erros com códigos estáveis;
- idempotency key para operações críticas;
- webhooks assinados, timestamp, proteção contra replay e inbox de eventos;
- outbox transacional para publicar eventos após commit;
- adaptadores com interface, implementação mock, implementação real e testes de contrato;
- tela de conexões mostrando conectado, expira em, último sucesso, último erro e botão testar;
- segredos fora do banco em texto puro; usar criptografia e secret manager em produção.

## 25. Segurança, privacidade e conformidade

- OWASP ASVS como referência proporcional;
- Argon2id para senhas, proteção contra credential stuffing e sessões revogáveis;
- MFA para perfis administrativos/financeiros;
- CSRF quando aplicável, CSP, headers seguros, CORS restrito e upload validado;
- autorização no backend em toda rota;
- testes de isolamento entre tenants;
- criptografia em trânsito e backup criptografado;
- log de auditoria append-only para eventos críticos;
- mascaramento de CPF/CNPJ, telefone e e-mail nas telas sem necessidade;
- política de retenção e descarte;
- exportação e anonimização LGPD sem quebrar documentos legais obrigatórios;
- consentimento por canal e lista de supressão;
- backup, restore testado e runbook de incidente;
- nenhum segredo real no Git, seed ou print.

## 26. Requisitos não funcionais

- desktop e mobile responsivos;
- acessibilidade WCAG 2.2 AA nas rotas essenciais;
- português do Brasil e preparação para i18n;
- moeda BRL, datas brasileiras e timezone correto;
- busca rápida e paginação server-side;
- metas iniciais: LCP abaixo de 2,5 s nas páginas públicas principais em conexão razoável; ações comuns do painel com resposta percebida rápida;
- health/readiness checks;
- migrações reproduzíveis e rollback documentado;
- suporte a backup/restore;
- nenhuma dependência paga indispensável para o ambiente local.

## 27. Estratégia de testes

- testes unitários para cálculo de preço, desconto, comissão, parcelas, estoque e estados de OS;
- testes de integração com PostgreSQL real isolado;
- E2E para login/permissão, venda, compra/recebimento, OS/peça, financeiro e CRM;
- teste de concorrência para reserva/baixa de estoque;
- testes de idempotência de webhook/pagamento;
- testes de isolamento multi-tenant;
- testes de acessibilidade nas jornadas principais;
- testes de contrato dos adaptadores externos com fixtures sem segredo;
- smoke test executado após migrations;
- relatório de cobertura como orientação, sem substituir cenários críticos.

## 28. Plano de execução por marcos

### Marco 0 — Descoberta e confirmação

- inspecionar o site apenas como referência pública;
- produzir mapa de processos atuais e perguntas em aberto;
- confirmar usuários, filiais, estoque, formas de pagamento, política de comissão, OS e canais;
- criar backlog MoSCoW, riscos, ERD preliminar e wireframes;
- nenhuma integração real ainda.

**Gate:** aprovação do escopo do MVP e dos fluxos.

### Marco 1 — Fundação local

- monorepo, Docker Compose, PostgreSQL, Redis, MinIO e Mailpit;
- autenticação, tenant, filial, usuários, perfis e auditoria;
- layout, design system, navegação, health e seed demo;
- CI local e testes básicos.

**Gate:** proprietário consegue instalar, entrar e navegar localmente.

### Marco 2 — Catálogo e estoque

- produtos, categorias, marcas, preços, depósitos, seriais, movimentos e inventário;
- importação CSV assistida;
- dashboards básicos.

**Gate:** cadastrar produto, receber estoque e rastrear serial.

### Marco 3 — Vendas e e-commerce MVP

- catálogo público, carrinho, checkout sandbox e pedido;
- orçamento/venda no backoffice, reserva, pagamento manual e saída;
- impressão e acompanhamento.

**Gate:** jornada completa de uma venda fictícia sem inconsistência de estoque.

### Marco 4 — Compras e financeiro

- cotação, pedido de compra, recebimento e entrada;
- contas a pagar/receber, caixa e relatórios iniciais.

**Gate:** compra gera estoque e financeiro; venda gera recebível.

### Marco 5 — Assistência técnica

- OS completa, orçamento, aprovação, peça, tempo, testes, entrega e garantia;
- rastreamento de peça por serial e cadeia de custódia.

**Gate:** OS fictícia completa com consumo/reversão de peça auditados.

### Marco 6 — CRM, vendedores e comissão

- funil, leads, atividades, tarefas, metas e carteira;
- cálculo, fechamento e estorno de comissões;
- portal do vendedor.

**Gate:** lead vira pedido e comissão possui memória de cálculo.

### Marco 7 — WhatsApp

- inbox com provider mock;
- implementação oficial após credenciais;
- conector QR opcional somente após aceite explícito de risco;
- consentimentos, templates, status e vínculo CRM.

**Gate:** atendimento de teste sem duplicação e com controle de acesso.

### Marco 8 — Entregas

- Shipment, expedição e modo manual;
- Melhor Envio/Correios após credenciais;
- 99 por API oficial se disponível para a conta; caso contrário, fluxo manual.

**Gate:** cotação/registro, etiqueta quando habilitada e rastreio normalizado.

### Marco 9 — Marketing, redes e URA

- calendário, aprovação, providers mock e publicação manual;
- OAuth e APIs oficiais canal a canal;
- URA local simulada, depois SIP/provedor real.

**Gate:** campanha de teste interna, opt-out e logs comprovados.

### Marco 10 — Migração, homologação e produção

- inventário e limpeza dos dados existentes;
- importações idempotentes com relatório;
- UAT, segurança, carga, backup/restore e treinamento;
- plano de DNS, SEO, janela de corte e rollback;
- publicação somente após aprovação formal.

## 29. Critérios globais de pronto

Uma funcionalidade só está pronta quando:

- requisitos e estados estão documentados;
- interface funciona em desktop e mobile;
- autorização backend foi testada;
- validações e mensagens de erro são úteis;
- migration e seed existem;
- testes relevantes passam;
- auditoria existe quando necessária;
- documentação e checklist foram atualizados;
- o proprietário recebeu instruções para testar;
- limitações não foram escondidas;
- aprovação do marco foi registrada.

## 30. Conduta do agente

- Não faça perguntas demais de uma vez. Pergunte apenas o necessário para o marco atual, em blocos curtos e priorizados.
- Quando faltar decisão, proponha uma opção recomendada e até duas alternativas com impacto.
- Preserve mudanças do proprietário e não sobrescreva arquivos sem inspecionar o diff.
- Faça commits pequenos com Conventional Commits, mas nunca publique repositório, faça deploy ou altere DNS sem autorização explícita.
- Antes de qualquer ação destrutiva, exporte/backup, mostre o alvo exato e peça aprovação.
- Não use dados reais em desenvolvimento sem necessidade e autorização.
- Não prometa “custo zero” para serviços externos. Diferencie licença open source, infraestrutura, provedor e consumo.
- Nunca invente que API da 99, Correios, Melhor Envio, Meta, Google, YouTube ou WhatsApp está liberada. Use documentação oficial atual e credenciais fornecidas legalmente.
- Não implementar emissão fiscal, contabilidade oficial ou gravação de chamadas como se fossem juridicamente validadas; criar integrações e solicitar validação contábil/jurídica.

## 31. Primeira resposta obrigatória do agente

Ao receber este prompt, não comece escrevendo centenas de arquivos. Responda primeiro em português com:

1. entendimento resumido do produto;
2. arquitetura recomendada e justificativa curta;
3. escopo recomendado do MVP;
4. sequência dos marcos;
5. riscos e dependências externas;
6. lista de no máximo 10 perguntas essenciais para o Marco 0;
7. comandos e pré-requisitos previstos para executar localmente;
8. proposta do primeiro entregável visível em até um ciclo curto.

Após as respostas do proprietário, crie o Marco 1. Ao final dele, entregue as URLs locais, usuários demo, comandos e checklist de teste. Pare no gate e aguarde aprovação antes do Marco 2.

## 32. Perguntas essenciais sugeridas para a descoberta

Priorize confirmar:

1. Quantas filiais, depósitos e usuários existirão inicialmente?
2. Qual tecnologia e banco sustentam o site atual, e quais dados podem ser exportados?
3. Quais formas de pagamento e gateways já são usados?
4. Há emissão de NF-e/NFC-e/NFS-e por algum sistema existente? Qual?
5. Como funcionam hoje comissão, devolução, garantia e aprovação de desconto?
6. Quais etapas reais da assistência e quais termos/checklists já são utilizados?
7. Qual modalidade do WhatsApp está ativa: aplicativo comum, Business App ou Cloud API?
8. Existem contas comerciais e acessos de desenvolvedor da Meta, Google, YouTube, Melhor Envio, Correios, 99 e telefonia?
9. Quais planilhas/sistemas contêm clientes, produtos, estoque, financeiro e OS?
10. Qual computador executará o ambiente local e qual sistema operacional ele usa?

## 33. Prioridade recomendada

Prioridade máxima no MVP:

1. autenticação, permissões e auditoria;
2. catálogo, estoque e serialização;
3. vendas e e-commerce;
4. compras e recebimento;
5. assistência e rastreio de peças;
6. financeiro;
7. CRM, vendedores e comissão.

Integrações de WhatsApp, entregas, redes sociais e URA entram depois que o núcleo transacional estiver correto. Todas devem nascer como adaptadores e começar em modo sandbox/manual.

---

**Inicie agora somente pelo Marco 0. Não avance automaticamente.**
