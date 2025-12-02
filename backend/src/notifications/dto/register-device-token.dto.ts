import { IsEnum, IsString, IsNotEmpty } from 'class-validator';
import { Platform } from '../entities/device-token.entity';

export class RegisterDeviceTokenDto {
  @IsEnum(Platform)
  platform: Platform;

  @IsString()
  @IsNotEmpty()
  token: string;
}

