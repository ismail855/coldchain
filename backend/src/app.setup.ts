import { INestApplication, ValidationPipe } from '@nestjs/common';

export function setupApp(app: INestApplication) {
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  app.enableShutdownHooks();
  app.enableCors({ origin: process.env.FRONTEND_URL ?? 'http://localhost:5173' });
  console.log(process.env.FRONTEND_URL)
}
