import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: true });
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true,
    forbidNonWhitelisted: true,
    transformOptions: { enableImplicitConversion: true },
  }));
  const config = app.get(ConfigService);
  const port = config.get('port') ?? 4000;
  await app.listen(port, '0.0.0.0');
  console.log(`🚀 DriveOS API running on http://0.0.0.0:${port}/api`);
}
bootstrap().catch((err) => { console.error(err); process.exit(1); });
