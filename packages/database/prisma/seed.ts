import { PrismaClient } from "@prisma/client";
import { hashPassword, ROLE_TEMPLATES, PERMISSIONS } from "@balao/auth";

const prisma = new PrismaClient();

// Senha padrão para todos os usuários de demonstração.
// Trocar/desativar antes de qualquer ambiente que não seja local.
const DEMO_PASSWORD = "Demo@123456";

async function main() {
  console.log("Seeding dados de demonstração (fictícios)...");

  const tenant = await prisma.tenant.upsert({
    where: { slug: "balao-castelo" },
    update: {},
    create: {
      name: "Balão da Informática Castelo",
      slug: "balao-castelo",
      document: "34.397.947/0001-08",
    },
  });

  const branch = await prisma.branch.upsert({
    where: { tenantId_code: { tenantId: tenant.id, code: "MATRIZ" } },
    update: {},
    create: {
      tenantId: tenant.id,
      name: "Loja Matriz — Av. Anchieta, 789",
      code: "MATRIZ",
    },
  });

  for (const key of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { key },
      update: {},
      create: {
        key,
        domain: key.split(".")[0],
        action: key.split(".").pop() as string,
      },
    });
  }

  const roleNames: Record<string, string> = {
    superadmin: "Proprietário/Superadmin",
    administrador: "Administrador",
    gerente: "Gerente",
    vendedor: "Vendedor",
    caixa: "Caixa/Financeiro",
    comprador: "Comprador",
    estoque: "Estoque",
    tecnico: "Técnico",
    atendente_whatsapp: "Atendente WhatsApp/CRM",
    marketing: "Marketing",
    entregador: "Entregador/Expedição",
    auditor: "Auditor somente leitura",
  };

  const roleIdByKey: Record<string, string> = {};

  for (const [key, permissionKeys] of Object.entries(ROLE_TEMPLATES)) {
    const role = await prisma.role.upsert({
      where: { tenantId_key: { tenantId: tenant.id, key } },
      update: {},
      create: {
        tenantId: tenant.id,
        key,
        name: roleNames[key] ?? key,
      },
    });
    roleIdByKey[key] = role.id;

    for (const permKey of permissionKeys) {
      const permission = await prisma.permission.findUniqueOrThrow({
        where: { key: permKey },
      });
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: { roleId: role.id, permissionId: permission.id },
        },
        update: {},
        create: { roleId: role.id, permissionId: permission.id },
      });
    }
  }

  const passwordHash = await hashPassword(DEMO_PASSWORD);

  const demoUsers: Array<{ email: string; name: string; roleKey: string }> = [
    { email: "owner@balao.demo", name: "Proprietário Demo", roleKey: "superadmin" },
    { email: "admin@balao.demo", name: "Administrador Demo", roleKey: "administrador" },
    { email: "gerente@balao.demo", name: "Gerente Demo", roleKey: "gerente" },
    { email: "vendedor@balao.demo", name: "Vendedor Demo", roleKey: "vendedor" },
    { email: "caixa@balao.demo", name: "Caixa Demo", roleKey: "caixa" },
    { email: "tecnico@balao.demo", name: "Técnico Demo", roleKey: "tecnico" },
  ];

  for (const demoUser of demoUsers) {
    const user = await prisma.user.upsert({
      where: { tenantId_email: { tenantId: tenant.id, email: demoUser.email } },
      update: {},
      create: {
        tenantId: tenant.id,
        name: demoUser.name,
        email: demoUser.email,
        passwordHash,
      },
    });

    await prisma.userBranch.upsert({
      where: { userId_branchId: { userId: user.id, branchId: branch.id } },
      update: {},
      create: { userId: user.id, branchId: branch.id },
    });

    const roleId = roleIdByKey[demoUser.roleKey];
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: user.id, roleId } },
      update: {},
      create: { userId: user.id, roleId },
    });
  }

  // ── Catálogo e estoque (Marco 2) ─────────────────────────────────
  const warehouse = await prisma.warehouse.upsert({
    where: { tenantId_code: { tenantId: tenant.id, code: "MATRIZ" } },
    update: {},
    create: { tenantId: tenant.id, branchId: branch.id, name: "Depósito Matriz", code: "MATRIZ" },
  });

  const priceTable =
    (await prisma.priceTable.findFirst({
      where: { tenantId: tenant.id, isDefault: true },
    })) ??
    (await prisma.priceTable.create({
      data: { tenantId: tenant.id, name: "Tabela padrão", isDefault: true },
    }));

  async function ensureCategory(name: string) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    return prisma.category.upsert({
      where: { tenantId_slug: { tenantId: tenant.id, slug } },
      update: {},
      create: { tenantId: tenant.id, name, slug },
    });
  }

  const brand = await prisma.brand.upsert({
    where: { tenantId_slug: { tenantId: tenant.id, slug: "generica-demo" } },
    update: {},
    create: { tenantId: tenant.id, name: "Genérica (demo)", slug: "generica-demo" },
  });

  const categories = {
    notebooks: await ensureCategory("Notebooks"),
    hardware: await ensureCategory("Hardware"),
    perifericos: await ensureCategory("Periféricos"),
    seminovos: await ensureCategory("Seminovos"),
  };

  type DemoProductSeed = {
    name: string;
    sku: string;
    categoryId: string;
    priceCents: number;
    isSerialized: boolean;
    kind: "SIMPLE" | "SEMINOVO";
    receiveQty?: number;
    serials?: string[];
  };

  const demoProducts: DemoProductSeed[] = [
    {
      name: 'Notebook Gamer Fictício 15.6" RTX (demo)',
      sku: "NB-GAMER-01",
      categoryId: categories.notebooks.id,
      priceCents: 6499900,
      isSerialized: true,
      kind: "SIMPLE",
      serials: ["NBGM0001", "NBGM0002"],
    },
    {
      name: "PC Montado Office Fictício i5 8GB (demo)",
      sku: "PC-OFFICE-01",
      categoryId: categories.hardware.id,
      priceCents: 219900,
      isSerialized: false,
      kind: "SIMPLE",
      receiveQty: 5,
    },
    {
      name: "Mouse Gamer Fictício RGB (demo)",
      sku: "MOUSE-GAMER-01",
      categoryId: categories.perifericos.id,
      priceCents: 8990,
      isSerialized: false,
      kind: "SIMPLE",
      receiveQty: 20,
    },
    {
      name: "SSD Fictício 1TB NVMe (demo)",
      sku: "SSD-1TB-01",
      categoryId: categories.hardware.id,
      priceCents: 34990,
      isSerialized: false,
      kind: "SIMPLE",
      receiveQty: 15,
    },
    {
      name: "Notebook Seminovo Fictício i7 (demo)",
      sku: "NB-SEMINOVO-01",
      categoryId: categories.seminovos.id,
      priceCents: 289900,
      isSerialized: true,
      kind: "SEMINOVO",
      serials: ["NBSN0001"],
    },
    {
      name: "Teclado Mecânico Fictício ABNT2 (demo)",
      sku: "TEC-MEC-01",
      categoryId: categories.perifericos.id,
      priceCents: 24990,
      isSerialized: false,
      kind: "SIMPLE",
      receiveQty: 10,
    },
  ];

  for (const item of demoProducts) {
    let product = await prisma.product.findFirst({
      where: { tenantId: tenant.id, name: item.name },
    });
    if (!product) {
      product = await prisma.product.create({
        data: {
          tenantId: tenant.id,
          name: item.name,
          categoryId: item.categoryId,
          brandId: brand.id,
          kind: item.kind,
          isSerialized: item.isSerialized,
        },
      });
    }

    let variant = await prisma.productVariant.findUnique({
      where: { productId_sku: { productId: product.id, sku: item.sku } },
    });
    if (!variant) {
      variant = await prisma.productVariant.create({
        data: { productId: product.id, sku: item.sku },
      });
      await prisma.price.create({
        data: {
          priceTableId: priceTable.id,
          productVariantId: variant.id,
          amountCents: item.priceCents,
        },
      });
    }

    const alreadyReceived = await prisma.stockMovement.findFirst({
      where: { tenantId: tenant.id, productVariantId: variant.id, type: "PURCHASE_IN" },
    });
    if (alreadyReceived) continue;

    if (item.serials) {
      for (const serial of item.serials) {
        const serialRecord = await prisma.serialNumber.create({
          data: {
            tenantId: tenant.id,
            productVariantId: variant.id,
            warehouseId: warehouse.id,
            serial,
            status: "IN_STOCK",
          },
        });
        await prisma.stockMovement.create({
          data: {
            tenantId: tenant.id,
            warehouseId: warehouse.id,
            productVariantId: variant.id,
            serialNumberId: serialRecord.id,
            type: "PURCHASE_IN",
            quantity: 1,
            unitCostCents: Math.round(item.priceCents * 0.7),
            documentType: "SeedDemo",
          },
        });
      }
    } else if (item.receiveQty) {
      await prisma.stockMovement.create({
        data: {
          tenantId: tenant.id,
          warehouseId: warehouse.id,
          productVariantId: variant.id,
          type: "PURCHASE_IN",
          quantity: item.receiveQty,
          unitCostCents: Math.round(item.priceCents * 0.7),
          documentType: "SeedDemo",
        },
      });
    }
  }

  // ── CRM, vendedores e comissão (Marco 6) ─────────────────────────
  const vendedor = await prisma.user.findUnique({
    where: { tenantId_email: { tenantId: tenant.id, email: "vendedor@balao.demo" } },
  });
  if (vendedor) {
    await prisma.sellerProfile.upsert({
      where: { userId: vendedor.id },
      update: {},
      create: { userId: vendedor.id, tenantId: tenant.id, team: "Loja Matriz" },
    });
  }

  const existingRule = await prisma.commissionRule.findFirst({
    where: { tenantId: tenant.id, name: "Comissão padrão (demo)" },
  });
  if (!existingRule) {
    await prisma.commissionRule.create({
      data: {
        tenantId: tenant.id,
        name: "Comissão padrão (demo)",
        basis: "REVENUE",
        percent: 5,
        validFrom: new Date(),
      },
    });
  }

  const existingPipeline = await prisma.pipeline.findFirst({
    where: { tenantId: tenant.id, name: "Varejo" },
  });
  if (!existingPipeline) {
    await prisma.pipeline.create({
      data: {
        tenantId: tenant.id,
        name: "Varejo",
        stages: {
          create: ["Novo", "Contato", "Proposta", "Negociação", "Fechado"].map((name, order) => ({
            name,
            order,
          })),
        },
      },
    });
  }

  // ── Clientes e fornecedores demo (Marcos 3/4) ────────────────────
  const existingCustomer = await prisma.customer.findFirst({
    where: { tenantId: tenant.id, name: "Cliente Fictício Demo" },
  });
  if (!existingCustomer) {
    await prisma.customer.create({
      data: {
        tenantId: tenant.id,
        name: "Cliente Fictício Demo",
        kind: "INDIVIDUAL",
        document: "000.000.000-00",
        email: "cliente.demo@balao.demo",
        phone: "(19) 90000-0000",
      },
    });
  }

  const existingSupplier = await prisma.supplier.findFirst({
    where: { tenantId: tenant.id, name: "Fornecedor Fictício Demo" },
  });
  if (!existingSupplier) {
    await prisma.supplier.create({
      data: {
        tenantId: tenant.id,
        name: "Fornecedor Fictício Demo",
        document: "00.000.000/0001-00",
        email: "fornecedor.demo@balao.demo",
        phone: "(19) 3000-0000",
        paymentTerms: "30 dias",
      },
    });
  }

  console.log("Seed concluído. Usuários de demonstração (senha: %s):", DEMO_PASSWORD);
  for (const u of demoUsers) {
    console.log(`  - ${u.email} (${u.roleKey})`);
  }
  console.log(`Catálogo demo: ${demoProducts.length} produtos recebidos em estoque (${warehouse.name}).`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
