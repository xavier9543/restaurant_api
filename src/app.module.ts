import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ProductsModule } from './products/products.module';
import { OrdersModule } from './orders/orders.module';
import { AuthModule } from './auth/auth.module';
import { CookieParserMiddleware } from './common/middleware/cookie-parser.middleware';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { RolesGuard } from './auth/guards/roles.guard';

@Module({
  imports: [ProductsModule, OrdersModule, AuthModule],
  controllers: [],
  providers: [
    // Aplicar el guard de JWT globalmente
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    // Aplicar el guard de roles globalmente
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // Aplicar el middleware de cookie-parser a todas las rutas
    consumer.apply(CookieParserMiddleware).forRoutes('*');
  }
}
