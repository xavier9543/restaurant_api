import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { envs } from './config/envs';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {  
  const app = await NestFactory.create(AppModule);
  
  // Configuración de validación global
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  app.enableCors();

  // Configuración de Swagger
  const config = new DocumentBuilder()
    .setTitle('API de Restaurante')
    .setDescription('API para gestión de productos y órdenes de un restaurante')
    .setVersion('1.0')
    .addTag('productos')
    .addTag('órdenes')
    .build();
  
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  await app.listen(envs.PORT);
  console.log(`Application is running on: http://localhost:${envs.PORT}`);
  console.log(`Swagger documentation available at: http://localhost:${envs.PORT}/docs`);
}
bootstrap();
