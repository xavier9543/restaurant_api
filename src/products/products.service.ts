import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { DbService } from '../db/db.service';

@Injectable()
export class ProductsService {
  constructor(private readonly dbService: DbService) {}

  async create(createProductDto: CreateProductDto) {
    const product = await this.dbService.product.create({
      data: {
        name: createProductDto.name,
        price: createProductDto.price,
        deletedAt: null // Aseguramos que el producto se crea como no eliminado
      }
    });

    return product;
  }

  async findAll() {
    const products = await this.dbService.product.findMany({
      where: {
        deletedAt: null // Solo productos no eliminados
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return products;
  }

  async findOne(id: string) {
    const product = await this.dbService.product.findFirst({
      where: { 
        id,
        deletedAt: null // Solo productos no eliminados
      }
    });

    if (!product) {
      throw new NotFoundException(`Producto con ID ${id} no encontrado`);
    }

    return product;
  }

  async update(id: string, updateProductDto: UpdateProductDto) {
    // Verificar si el producto existe
    await this.findOne(id);

    // Actualizar el producto
    const updatedProduct = await this.dbService.product.update({
      where: { id },
      data: updateProductDto,
    });

    return updatedProduct;
  }

  async remove(id: string) {
    // Verificar si el producto existe
    await this.findOne(id);

    // Borrado lógico: actualizar el campo deletedAt con la fecha actual
    await this.dbService.product.update({
      where: { id },
      data: { deletedAt: new Date() }
    });

    return { id, message: `Producto con ID ${id} ha sido eliminado lógicamente` };
  }
}
