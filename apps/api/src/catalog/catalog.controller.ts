import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { SessionGuard } from "../auth/session.guard";
import { CurrentUser, CurrentUserPayload } from "../auth/current-user.decorator";
import { CatalogService } from "./catalog.service";
import { CreateCategoryDto } from "./dto/create-category.dto";
import { CreateBrandDto } from "./dto/create-brand.dto";
import { CreateProductDto } from "./dto/create-product.dto";

@UseGuards(SessionGuard)
@Controller("catalog")
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get("categories")
  listCategories(@CurrentUser() user: CurrentUserPayload) {
    return this.catalogService.listCategories(user.tenantId);
  }

  @Post("categories")
  createCategory(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateCategoryDto
  ) {
    return this.catalogService.createCategory(user.tenantId, dto);
  }

  @Get("brands")
  listBrands(@CurrentUser() user: CurrentUserPayload) {
    return this.catalogService.listBrands(user.tenantId);
  }

  @Post("brands")
  createBrand(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateBrandDto
  ) {
    return this.catalogService.createBrand(user.tenantId, dto);
  }

  @Get("products")
  listProducts(@CurrentUser() user: CurrentUserPayload) {
    return this.catalogService.listProducts(user.tenantId);
  }

  @Get("products/:id")
  getProduct(
    @CurrentUser() user: CurrentUserPayload,
    @Param("id") id: string
  ) {
    return this.catalogService.getProduct(user.tenantId, id);
  }

  @Post("products")
  createProduct(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateProductDto
  ) {
    return this.catalogService.createProduct(user, dto);
  }
}
