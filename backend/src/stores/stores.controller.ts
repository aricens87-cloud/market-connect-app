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
import { StoresService } from './stores.service';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/decorators/roles.decorator';
import { Public } from '../common/decorators/public.decorator';
import { ShipmentsService } from '../shipments/shipments.service';
import { ItemsService } from '../items/items.service';

@ApiTags('Stores')
@Controller('stores')
export class StoresController {
  constructor(
    private readonly storesService: StoresService,
    private readonly shipmentsService: ShipmentsService,
    private readonly itemsService: ItemsService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SELLER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new store (Seller only)' })
  async create(@Request() req, @Body() createStoreDto: CreateStoreDto) {
    return this.storesService.create(req.user.id, createStoreDto);
  }

  @Get()
  @Public()
  @ApiOperation({ summary: 'Get all active stores' })
  @ApiResponse({ status: 200, description: 'List of active stores' })
  async findAll(@Query('activeOnly') activeOnly?: string) {
    const active = activeOnly !== 'false';
    return this.storesService.findAll(active);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get store by ID' })
  @ApiResponse({ status: 200, description: 'Store details' })
  @ApiResponse({ status: 404, description: 'Store not found' })
  async findOne(@Param('id') id: string) {
    return this.storesService.findOne(id);
  }

  @Get(':id/shipments')
  @ApiOperation({ summary: 'Get shipments for a store' })
  async getShipments(@Param('id') id: string, @Query('activeOnly') activeOnly?: string) {
    const active = activeOnly !== 'false';
    return this.shipmentsService.findAll(id, active);
  }

  @Get(':id/items')
  @ApiOperation({ summary: 'Get items for a store' })
  async getItems(
    @Param('id') id: string,
    @Query('category') category?: string,
    @Query('inStock') inStock?: string,
    @Query('search') search?: string,
  ) {
    return this.itemsService.findAll(id, { category, inStock: inStock === 'true', search });
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SELLER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update store (Owner only)' })
  async update(
    @Param('id') id: string,
    @Request() req,
    @Body() updateStoreDto: UpdateStoreDto,
  ) {
    return this.storesService.update(id, req.user.id, updateStoreDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SELLER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete store (Owner only)' })
  async remove(@Param('id') id: string, @Request() req) {
    await this.storesService.remove(id, req.user.id);
    return { message: 'Store deleted successfully' };
  }
}
