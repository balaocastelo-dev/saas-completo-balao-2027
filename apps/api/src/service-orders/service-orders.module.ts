import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { StockModule } from "../stock/stock.module";
import { ServiceOrdersController } from "./service-orders.controller";
import { ServiceOrdersService } from "./service-orders.service";

@Module({
  imports: [AuthModule, StockModule],
  controllers: [ServiceOrdersController],
  providers: [ServiceOrdersService],
})
export class ServiceOrdersModule {}
