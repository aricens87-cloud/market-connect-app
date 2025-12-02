import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { UpdatePaymentStatusDto } from './dto/update-payment-status.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/decorators/roles.decorator';
import { OrderStatus } from './entities/order.entity';

@ApiTags('Seller Orders')
@Controller('seller/orders')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SELLER)
@ApiBearerAuth()
export class SellerOrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  @ApiOperation({ summary: 'Get seller orders' })
  async findAll(@Request() req, @Query('status') status?: OrderStatus) {
    // For now, get all stores owned by seller and their orders
    // In a full implementation, you'd get stores first, then orders
    return this.ordersService.findAll(undefined, undefined);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get order by ID (Seller)' })
  async findOne(@Param('id') id: string) {
    return this.ordersService.findOne(id);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update order status (Seller)' })
  @ApiResponse({ status: 200, description: 'Order status updated' })
  async updateStatus(
    @Param('id') id: string,
    @Request() req,
    @Body() updateStatusDto: UpdateOrderStatusDto,
  ) {
    return this.ordersService.updateStatus(id, req.user.id, updateStatusDto);
  }

  @Patch(':id/payment')
  @ApiOperation({ summary: 'Update payment status (Seller)' })
  @ApiResponse({ status: 200, description: 'Payment status updated' })
  async updatePayment(
    @Param('id') id: string,
    @Request() req,
    @Body() updatePaymentDto: UpdatePaymentStatusDto,
  ) {
    return this.ordersService.updatePaymentStatus(id, req.user.id, updatePaymentDto);
  }
}

