import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { envs } from './config/envs';

async function bootstrap() {
  const { DATABASE_URL } = envs;
  console.log('DATABASE_URL', DATABASE_URL);
  
  const app = await NestFactory.create(AppModule);
  await app.listen(envs.PORT);
  console.log(`Application is running on: http://localhost:${envs.PORT}`);
}
bootstrap();
