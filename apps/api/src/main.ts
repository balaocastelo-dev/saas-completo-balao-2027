import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import cookieParser from "cookie-parser";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(cookieParser());
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, transform: true })
  );
  app.enableCors({
    origin: [
      "http://localhost:3007",
      "http://localhost:3008",
      "http://localhost:3009",
    ],
    credentials: true,
  });
  app.setGlobalPrefix("api/v1", { exclude: ["health"] });

  const port = process.env.API_PORT ? Number(process.env.API_PORT) : 3333;
  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log(`API central ouvindo em http://localhost:${port}`);
}

bootstrap();
