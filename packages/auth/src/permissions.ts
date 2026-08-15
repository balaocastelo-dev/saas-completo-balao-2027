// Catálogo inicial de permissões (RBAC) — seção 8 do prompt mestre.
// domain.resource.action

export const PERMISSIONS = [
  // administração
  "admin.tenant.manage",
  "admin.users.manage",
  "admin.roles.manage",
  "admin.audit.view",

  // vendas
  "sales.order.view",
  "sales.order.create",
  "sales.order.edit",
  "sales.order.approve",
  "sales.order.cancel",
  "sales.order.refund",
  "sales.margin.view",

  // estoque
  "inventory.view",
  "inventory.movement.create",
  "inventory.adjust.approve",

  // compras
  "purchasing.order.view",
  "purchasing.order.create",
  "purchasing.order.approve",

  // assistência técnica
  "service.order.view",
  "service.order.create",
  "service.order.approve",
  "service.part.consume",

  // financeiro
  "finance.payable.view",
  "finance.payable.manage",
  "finance.receivable.view",
  "finance.receivable.manage",
  "finance.reports.view",

  // comissão
  "commission.view",
  "commission.manage",

  // CRM
  "crm.lead.view",
  "crm.lead.manage",
  "crm.whatsapp.use",

  // exportação
  "data.export",
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number];

export const ROLE_TEMPLATES: Record<string, PermissionKey[]> = {
  superadmin: [...PERMISSIONS],
  administrador: [...PERMISSIONS],
  gerente: [
    "sales.order.view",
    "sales.order.approve",
    "sales.margin.view",
    "inventory.view",
    "inventory.adjust.approve",
    "purchasing.order.view",
    "purchasing.order.approve",
    "service.order.view",
    "service.order.approve",
    "finance.reports.view",
    "commission.view",
    "crm.lead.view",
    "data.export",
  ],
  vendedor: [
    "sales.order.view",
    "sales.order.create",
    "sales.order.edit",
    "inventory.view",
    "crm.lead.view",
    "crm.lead.manage",
    "crm.whatsapp.use",
  ],
  caixa: [
    "sales.order.view",
    "finance.payable.view",
    "finance.receivable.view",
    "finance.receivable.manage",
  ],
  comprador: ["purchasing.order.view", "purchasing.order.create", "inventory.view"],
  estoque: ["inventory.view", "inventory.movement.create"],
  tecnico: [
    "service.order.view",
    "service.order.create",
    "service.part.consume",
  ],
  atendente_whatsapp: ["crm.lead.view", "crm.lead.manage", "crm.whatsapp.use"],
  marketing: ["crm.lead.view", "data.export"],
  entregador: ["sales.order.view"],
  auditor: ["admin.audit.view", "finance.reports.view", "data.export"],
};
