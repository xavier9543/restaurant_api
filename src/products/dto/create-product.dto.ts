import { IsString, IsNotEmpty, IsNumber, Min } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class CreateProductDto {
  @ApiProperty({
    description: 'Nombre del producto',
    example: 'Hamburguesa',
    required: true
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Precio del producto (debe ser mayor a 0)',
    example: 9.99,
    minimum: 0.01,
    required: true
  })
  @IsNumber()
  @Min(0.01)
  price: number;
}

