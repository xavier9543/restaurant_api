import { Type } from "class-transformer";
import { ArrayNotEmpty, ValidateNested, IsInt, Min, IsUUID } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class OrderItemDto {
  @ApiProperty({
    description: 'ID del producto',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: true
  })
  @IsUUID()
  productId: string;

  @ApiProperty({
    description: 'Cantidad del producto (mínimo 1)',
    example: 2,
    minimum: 1,
    required: true
  })
  @IsInt()
  @Min(1)
  quantity: number;
}

export class CreateOrderDto {
  @ApiProperty({
    description: 'Lista de productos para la orden',
    type: [OrderItemDto],
    required: true
  })
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];
}
