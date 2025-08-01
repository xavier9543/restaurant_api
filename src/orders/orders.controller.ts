import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('órdenes')
@ApiBearerAuth('JWT')
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @Roles('WAITER', 'ADMIN')
  @ApiOperation({ summary: 'Crear una nueva orden' })
  @ApiBody({ type: CreateOrderDto, description: 'Datos de la orden con productos' })
  @ApiResponse({ status: 201, description: 'La orden ha sido creada exitosamente.' })
  @ApiResponse({ status: 400, description: 'Solicitud incorrecta.' })
  @ApiResponse({ status: 401, description: 'No autorizado.' })
  @ApiResponse({ status: 403, description: 'Prohibido - Rol insuficiente.' })
  @ApiResponse({ status: 404, description: 'Producto no encontrado.' })
  create(@Body() createOrderDto: CreateOrderDto) {
    return this.ordersService.create(createOrderDto);
  }

  @Get()
  @Roles('WAITER', 'ADMIN')
  @ApiOperation({ summary: 'Obtener todas las órdenes con sus productos' })
  @ApiResponse({ status: 200, description: 'Devuelve todas las órdenes con sus productos.' })
  @ApiResponse({ status: 401, description: 'No autorizado.' })
  @ApiResponse({ status: 403, description: 'Prohibido - Rol insuficiente.' })
  findAll() {
    return this.ordersService.findAll();
  }

  @Get(':id')
  @Roles('WAITER', 'ADMIN')
  @ApiOperation({ summary: 'Obtener una orden por id con sus productos' })
  @ApiParam({ name: 'id', description: 'ID de la orden' })
  @ApiResponse({ status: 200, description: 'Devuelve la orden con sus productos.' })
  @ApiResponse({ status: 401, description: 'No autorizado.' })
  @ApiResponse({ status: 403, description: 'Prohibido - Rol insuficiente.' })
  @ApiResponse({ status: 404, description: 'Orden no encontrada.' })
  findOne(@Param('id') id: string) {
    return this.ordersService.findOne(id);
  }

  @Patch(':id')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Actualizar una orden (No implementado)' })
  @ApiParam({ name: 'id', description: 'ID de la orden' })
  @ApiResponse({ status: 400, description: 'La actualización de órdenes no está soportada.' })
  @ApiResponse({ status: 401, description: 'No autorizado.' })
  @ApiResponse({ status: 403, description: 'Prohibido - Rol insuficiente.' })
  update(@Param('id') id: string, @Body() updateOrderDto: UpdateOrderDto) {
    return this.ordersService.update(id, updateOrderDto);
  }

  @Delete(':id')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Eliminar una orden' })
  @ApiParam({ name: 'id', description: 'ID de la orden' })
  @ApiResponse({ status: 200, description: 'La orden ha sido eliminada exitosamente.' })
  @ApiResponse({ status: 401, description: 'No autorizado.' })
  @ApiResponse({ status: 403, description: 'Prohibido - Rol insuficiente.' })
  @ApiResponse({ status: 404, description: 'Orden no encontrada.' })
  remove(@Param('id') id: string) {
    return this.ordersService.remove(id);
  }
}
