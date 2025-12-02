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
import { ItemsService } from './items.service';
import { CreateItemDto } from './dto/create-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';
import { FilterItemsDto } from './dto/filter-items.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/decorators/roles.decorator';

@ApiTags('Items')
@Controller('items')
export class ItemsController {
  constructor(private readonly itemsService: ItemsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SELLER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new item (Seller only)' })
  async create(@Request() req, @Body() createItemDto: CreateItemDto & { storeId: string }) {
    return this.itemsService.create(createItemDto.storeId, req.user.id, createItemDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all items (filtered)' })
  async findAll(
    @Query('storeId') storeId: string,
    @Query() filters: FilterItemsDto,
  ) {
    return this.itemsService.findAll(storeId, filters);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get item by ID' })
  async findOne(@Param('id') id: string) {
    return this.itemsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SELLER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update item (Owner only)' })
  async update(
    @Param('id') id: string,
    @Request() req,
    @Body() updateItemDto: UpdateItemDto,
  ) {
    return this.itemsService.update(id, req.user.id, updateItemDto);
  }

  @Patch(':id/toggle-active')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SELLER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Toggle item active status (Owner only)' })
  async toggleActive(@Param('id') id: string, @Request() req) {
    return this.itemsService.toggleActive(id, req.user.id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SELLER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete item (Owner only)' })
  async remove(@Param('id') id: string, @Request() req) {
    await this.itemsService.remove(id, req.user.id);
    return { message: 'Item deleted successfully' };
  }
}

