import { IsString, IsOptional, IsNotEmpty, IsDateString } from 'class-validator';

export class CreateShipmentDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsDateString()
  @IsOptional()
  arrivalDate?: string;
}

