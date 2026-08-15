import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { HealthModule } from "./health/health.module";
import { AuthModule } from "./auth/auth.module";
import { CatalogModule } from "./catalog/catalog.module";
import { StockModule } from "./stock/stock.module";
import { SalesModule } from "./sales/sales.module";
import { PurchasingModule } from "./purchasing/purchasing.module";
import { FinanceModule } from "./finance/finance.module";
import { ServiceOrdersModule } from "./service-orders/service-orders.module";
import { CrmModule } from "./crm/crm.module";
import { MessagingModule } from "./messaging/messaging.module";
import { ShippingModule } from "./shipping/shipping.module";
import { MarketingModule } from "./marketing/marketing.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    HealthModule,
    AuthModule,
    CatalogModule,
    StockModule,
    SalesModule,
    PurchasingModule,
    FinanceModule,
    ServiceOrdersModule,
    CrmModule,
    MessagingModule,
    ShippingModule,
    MarketingModule,
  ],
})
export class AppModule {}
