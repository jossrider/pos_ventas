import { IsInt, IsNotEmpty, IsNumber } from 'class-validator';

export class CreateProductDto {
  @IsNotEmpty({ message: 'El nombre del producto es obligatorio!' })
  name: string;
  
  @IsNotEmpty({ message: 'La imagen es obligatoria!' })
  image: string;

  @IsNotEmpty({ message: 'El precio del producto es obligatorio!' })
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Valor no valido!' })
  price: number;

  @IsNotEmpty({ message: 'La cantidad no puede ir vacia!' })
  @IsNumber({ maxDecimalPlaces: 0 }, { message: 'cantidad no válida!' })
  inventory: number;

  @IsNotEmpty({ message: 'La categoria es obligatoria' })
  @IsInt({ message: 'Valor no válido!' })
  categoryId: number;
}
