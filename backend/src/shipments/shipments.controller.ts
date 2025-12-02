import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ShipmentsService } from './shipments.service';
import { CreateShipmentDto } from './dto/create-shipment.dto';
import { UpdateShipmentDto } from './dto/update-shipment.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/decorators/roles.decorator';

@ApiTags('Shipments')
@Controller('shipments')
export class ShipmentsController {
  constructor(private readonly shipmentsService: ShipmentsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SELLER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new shipment (Seller only)' })
  async create(@Request() req, @Body() createShipmentDto: CreateShipmentDto & { storeId: string }) {
    return this.shipmentsService.create(createShipmentDto.storeId, req.user.id, createShipmentDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all shipments' })
  async findAll(@Query('storeId') storeId?: string, @Query('activeOnly') activeOnly?: string) {
    const active = activeOnly !== 'false';
    return this.shipmentsService.findAll(storeId, active);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get shipment by ID' })
  async findOne(@Param('id') id: string) {
    return this.shipmentsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SELLER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update shipment (Owner only)' })
  async update(
    @Param('id') id: string,
    @Request() req,
    @Body() updateShipmentDto: UpdateShipmentDto,
  ) {
    return this.shipmentsService.update(id, req.user.id, updateShipmentDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SELLER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete shipment (Owner only)' })
  async remove(@Param('id') id: string, @Request() req) {
    await this.shipmentsService.remove(id, req.user.id);
    return { message: 'Shipment deleted successfully' };
  }
}

