import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Order, OrderStatus, PaymentStatus } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { UpdatePaymentStatusDto } from './dto/update-payment-status.dto';
import { ItemsService } from '../items/items.service';
import { StoresService } from '../stores/stores.service';
import { Item } from '../items/entities/item.entity';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private ordersRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemsRepository: Repository<OrderItem>,
    @InjectRepository(Item)
    private itemsRepository: Repository<Item>,
    private itemsService: ItemsService,
    private storesService: StoresService,
  ) {}

  async create(customerId: string, createOrderDto: CreateOrderDto): Promise<Order> {
    // Verify store exists
    const store = await this.storesService.findOne(createOrderDto.storeId);

    // Get items and verify stock
    const itemIds = createOrderDto.items.map((item) => item.itemId);
    const items = await Promise.all(itemIds.map((id) => this.itemsService.findOne(id)));

    // Calculate total and verify stock
    let totalAmount = 0;
    const orderItems: OrderItem[] = [];

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const orderItemDto = createOrderDto.items[i];

      if (item.storeId !== createOrderDto.storeId) {
        throw new BadRequestException(`Item ${item.id} does not belong to store ${createOrderDto.storeId}`);
      }

      if (item.stockQuantity < orderItemDto.quantity) {
        throw new BadRequestException(
          `Insufficient stock for item ${item.name}. Available: ${item.stockQuantity}, Requested: ${orderItemDto.quantity}`,
        );
      }

      const lineTotal = item.price * orderItemDto.quantity;
      totalAmount += lineTotal;

      // Create order item snapshot
      const orderItem = this.orderItemsRepository.create({
        itemId: item.id,
        itemNameSnapshot: item.name,
        unitPriceSnapshot: item.price,
        quantity: orderItemDto.quantity,
        lineTotal,
      });
      orderItems.push(orderItem);

      // Deduct stock directly
      item.stockQuantity -= orderItemDto.quantity;
      await this.itemsRepository.save(item);
    }

    // Create order
    const order = this.ordersRepository.create({
      customerId,
      storeId: createOrderDto.storeId,
      totalAmount,
      paymentMethod: createOrderDto.paymentMethod,
      paymentStatus: PaymentStatus.PENDING,
      status: OrderStatus.PENDING,
      deliveryType: createOrderDto.deliveryType,
      deliveryAddress: createOrderDto.deliveryAddress,
      deliveryCity: createOrderDto.deliveryCity,
      deliveryPostalCode: createOrderDto.deliveryPostalCode,
      deliveryPhone: createOrderDto.deliveryPhone,
      orderItems,
    });

    const savedOrder = await this.ordersRepository.save(order);
    return this.findOne(savedOrder.id);
  }

  async findAll(customerId?: string, storeId?: string): Promise<Order[]> {
    const where: any = {};
    if (customerId) {
      where.customerId = customerId;
    }
    if (storeId) {
      where.storeId = storeId;
    }
    return this.ordersRepository.find({
      where,
      relations: ['customer', 'store', 'orderItems', 'orderItems.item'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Order> {
    const order = await this.ordersRepository.findOne({
      where: { id },
      relations: ['customer', 'store', 'orderItems', 'orderItems.item'],
    });
    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }
    return order;
  }

  async updateStatus(
    id: string,
    ownerId: string,
    updateStatusDto: UpdateOrderStatusDto,
  ): Promise<Order> {
    const order = await this.findOne(id);
    const store = await this.storesService.findOne(order.storeId);
    if (store.ownerId !== ownerId) {
      throw new ForbiddenException('You can only update orders for your own store');
    }
    order.status = updateStatusDto.status;
    return this.ordersRepository.save(order);
  }

  async updatePaymentStatus(
    id: string,
    ownerId: string,
    updatePaymentDto: UpdatePaymentStatusDto,
  ): Promise<Order> {
    const order = await this.findOne(id);
    const store = await this.storesService.findOne(order.storeId);
    if (store.ownerId !== ownerId) {
      throw new ForbiddenException('You can only update payment status for your own store orders');
    }
    order.paymentStatus = updatePaymentDto.paymentStatus;
    return this.ordersRepository.save(order);
  }

  async findByStore(storeId: string, status?: OrderStatus): Promise<Order[]> {
    const where: any = { storeId };
    if (status) {
      where.status = status;
    }
    return this.ordersRepository.find({
      where,
      relations: ['customer', 'store', 'orderItems', 'orderItems.item'],
      order: { createdAt: 'DESC' },
    });
  }
}

