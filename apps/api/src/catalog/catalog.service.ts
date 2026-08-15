import { Injectable, NotFoundException } from "@nestjs/common";
import { prisma } from "@balao/database";
import { slugify } from "../common/slug";
import { CreateCategoryDto } from "./dto/create-category.dto";
import { CreateBrandDto } from "./dto/create-brand.dto";
import { CreateProductDto } from "./dto/create-product.dto";
import type { CurrentUserPayload } from "../auth/current-user.decorator";

@Injectable()
export class CatalogService {
  listCategories(tenantId: string) {
    return prisma.category.findMany({
      where: { tenantId },
      orderBy: { name: "asc" },
    });
  }

  async createCategory(tenantId: string, dto: CreateCategoryDto) {
    return prisma.category.create({
      data: {
        tenantId,
        name: dto.name,
        slug: slugify(dto.name),
        parentId: dto.parentId,
      },
    });
  }

  listBrands(tenantId: string) {
    return prisma.brand.findMany({
      where: { tenantId },
      orderBy: { name: "asc" },
    });
  }

  async createBrand(tenantId: string, dto: CreateBrandDto) {
    return prisma.brand.create({
      data: { tenantId, name: dto.name, slug: slugify(dto.name) },
    });
  }

  listProducts(tenantId: string) {
    return prisma.product.findMany({
      where: { tenantId },
      include: {
        category: true,
        brand: true,
        variants: {
          include: {
            prices: { where: { priceTable: { isDefault: true } } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async getProduct(tenantId: string, id: string) {
    const product = await prisma.product.findFirst({
      where: { id, tenantId },
      include: {
        category: true,
        brand: true,
        variants: {
          include: {
            prices: true,
            serialNumbers: true,
          },
        },
      },
    });
    if (!product) {
      throw new NotFoundException("Produto não encontrado");
    }
    return product;
  }

  private async getOrCreateDefaultPriceTable(tenantId: string) {
    const existing = await prisma.priceTable.findFirst({
      where: { tenantId, isDefault: true },
    });
    if (existing) return existing;

    return prisma.priceTable.create({
      data: { tenantId, name: "Tabela padrão", isDefault: true },
    });
  }

  async createProduct(user: CurrentUserPayload, dto: CreateProductDto) {
    const priceTable = await this.getOrCreateDefaultPriceTable(user.tenantId);

    const product = await prisma.$transaction(async (tx) => {
      const created = await tx.product.create({
        data: {
          tenantId: user.tenantId,
          name: dto.name,
          description: dto.description,
          categoryId: dto.categoryId,
          brandId: dto.brandId,
          kind: dto.kind ?? "SIMPLE",
          isSerialized: dto.isSerialized ?? false,
          variants: {
            create: {
              sku: dto.sku,
              prices: {
                create: {
                  priceTableId: priceTable.id,
                  amountCents: dto.priceCents,
                },
              },
            },
          },
        },
        include: { variants: { include: { prices: true } } },
      });

      await tx.auditLog.create({
        data: {
          tenantId: user.tenantId,
          actorId: user.id,
          action: "create",
          entityType: "Product",
          entityId: created.id,
          afterData: { name: created.name, sku: dto.sku },
        },
      });

      return created;
    });

    return product;
  }
}
