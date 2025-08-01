import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { DbService } from '../db/db.service';
import { ProductsService } from '../products/products.service';

@Injectable()
export class OrdersService {
  constructor(
    private readonly dbService: DbService,
    private readonly productsService: ProductsService
  ) {}

  async create(createOrderDto: CreateOrderDto) {
    try {
      // Verificar que todos los productos existan y calcular el precio total
      let totalPrice = 0;
      const orderItemsCreate: any = [];

      // Procesar cada item de la orden
      for (const item of createOrderDto.items) {
        // Buscar el producto para verificar que existe y obtener su precio
        const product = await this.productsService.findOne(item.productId);
        if (!product) {
          throw new NotFoundException(`Producto con ID ${item.productId} no encontrado`);
        }
        
        
        // Convertir el precio a número para cálculos
        const itemPrice = parseFloat(product.price.toString());
        const itemTotal = itemPrice * item.quantity;
        
        totalPrice += itemTotal;
        
        // Preparar el objeto para crear el OrderItem
        orderItemsCreate.push({
          quantity: item.quantity,
          productId: item.productId
        });
      }

      // Crear la orden y sus items en una transacción
      const order = await this.dbService.order.create({
        data: {
          total: totalPrice,
          deletedAt: null, // Aseguramos que la orden se crea como no eliminada
          orderItems: {
            createMany: {
              data: orderItemsCreate
            }
          }
        },
        select: {
          id: true,
          total: true,
          orderItems: {
            select: {
              quantity: true,
              product: {select: {id: true, name: true, price: true}},
            },
          }
        }
      });

      return order;
    } catch (error) {
      console.error('Error creating order:', error);
      throw new BadRequestException(`Error al crear la orden: ${error.message}`);
    }
  }

  async findAll() {
    const orders = await this.dbService.order.findMany({
      where: {
        deletedAt: null // Solo órdenes no eliminadas
      },
      select: {
        id: true,
        total: true,
        orderItems: {
          select: {
            id: true,
            quantity: true,
            product: {select: {id: true, name: true, price: true}},
          }
        },
        createdAt: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return orders;
  }

  async findOne(id: string) {
    const order = await this.dbService.order.findFirst({
      where: { 
        id,
        deletedAt: null // Solo órdenes no eliminadas
      },
    select: {
        id: true,
        total: true,
        orderItems: {
          
          select: {
            id: true,
            quantity: true,
            product: {select: {id: true, name: true, price: true}},
          }
        }
      },
    });

    if (!order) {
      throw new NotFoundException(`Orden con ID ${id} no encontrada`);
    }

    return order;
  }

  async update(id: string, updateOrderDto: UpdateOrderDto) {
    // Esta funcionalidad no se implementará por ahora
    // ya que no es común actualizar órdenes en un sistema de restaurante
    throw new BadRequestException('La actualización de órdenes no está soportada');
  }

  async remove(id: string) {
    // Verificar si la orden existe
    await this.findOne(id);

    // Borrado lógico: actualizar el campo deletedAt con la fecha actual
    await this.dbService.order.update({
      where: { id },
      data: { deletedAt: new Date() }
    });

    return { message: `Orden con ID ${id} ha sido eliminada lógicamente` };
  }
}
