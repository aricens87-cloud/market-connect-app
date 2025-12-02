import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RatingsService } from './ratings.service';
import { CreateRatingDto } from './dto/create-rating.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@ApiTags('Ratings')
@Controller('ratings')
export class RatingsController {
  constructor(private readonly ratingsService: RatingsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a rating for a store (Customer only)' })
  @ApiResponse({ status: 201, description: 'Rating created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid rating request' })
  async create(@Request() req, @Body() createRatingDto: CreateRatingDto) {
    return this.ratingsService.create(req.user.id, createRatingDto);
  }

  @Get('store/:storeId')
  @ApiOperation({ summary: 'Get ratings for a store' })
  async findByStore(@Param('storeId') storeId: string) {
    return this.ratingsService.findByStore(storeId);
  }

  @Get('store/:storeId/average')
  @ApiOperation({ summary: 'Get average rating for a store' })
  async getAverageRating(@Param('storeId') storeId: string) {
    return this.ratingsService.getAverageRating(storeId);
  }

  @Get('order/:orderId')
  @ApiOperation({ summary: 'Get rating for an order' })
  async findByOrder(@Param('orderId') orderId: string) {
    return this.ratingsService.findByOrder(orderId);
  }
}

