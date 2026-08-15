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

  console.log("Seed concluído. Usuários de demonstração (senha: %s):", DEMO_PASSWORD);
  for (const u of demoUsers) {
    console.log(`  - ${u.email} (${u.roleKey})`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
