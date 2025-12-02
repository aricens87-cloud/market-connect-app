import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rating } from './entities/rating.entity';
import { CreateRatingDto } from './dto/create-rating.dto';
import { OrdersService } from '../orders/orders.service';
import { OrderStatus } from '../orders/entities/order.entity';

@Injectable()
export class RatingsService {
  constructor(
    @InjectRepository(Rating)
    private ratingsRepository: Repository<Rating>,
    private ordersService: OrdersService,
  ) {}

  async create(customerId: string, createRatingDto: CreateRatingDto): Promise<Rating> {
    // Verify order exists and belongs to customer
    const order = await this.ordersService.findOne(createRatingDto.orderId);

    if (order.customerId !== customerId) {
      throw new ForbiddenException('You can only rate orders you placed');
    }

    if (order.storeId !== createRatingDto.storeId) {
      throw new BadRequestException('Order does not belong to the specified store');
    }

    // Verify order is delivered
    if (order.status !== OrderStatus.DELIVERED) {
      throw new BadRequestException('You can only rate delivered orders');
    }

    // Check if rating already exists for this order
    const existingRating = await this.ratingsRepository.findOne({
      where: {
        orderId: createRatingDto.orderId,
        customerId,
      },
    });

    if (existingRating) {
      throw new BadRequestException('You have already rated this order');
    }

    // Create rating
    const rating = this.ratingsRepository.create({
      customerId,
      storeId: createRatingDto.storeId,
      orderId: createRatingDto.orderId,
      rating: createRatingDto.rating,
      comment: createRatingDto.comment,
    });

    return this.ratingsRepository.save(rating);
  }

  async findByStore(storeId: string): Promise<Rating[]> {
    return this.ratingsRepository.find({
      where: { storeId },
      relations: ['customer', 'order'],
      order: { createdAt: 'DESC' },
    });
  }

  async getAverageRating(storeId: string): Promise<{ average: number; count: number }> {
    const ratings = await this.findByStore(storeId);
    if (ratings.length === 0) {
      return { average: 0, count: 0 };
    }
    const sum = ratings.reduce((acc, r) => acc + r.rating, 0);
    const average = sum / ratings.length;
    return { average: Math.round(average * 10) / 10, count: ratings.length };
  }

  async findByOrder(orderId: string): Promise<Rating | null> {
    return this.ratingsRepository.findOne({
      where: { orderId },
      relations: ['customer', 'store'],
    });
  }
}

