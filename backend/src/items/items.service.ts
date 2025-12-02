import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Item } from './entities/item.entity';
import { CreateItemDto } from './dto/create-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';
import { FilterItemsDto } from './dto/filter-items.dto';
import { StoresService } from '../stores/stores.service';

@Injectable()
export class ItemsService {
  constructor(
    @InjectRepository(Item)
    private itemsRepository: Repository<Item>,
    private storesService: StoresService,
  ) {}

  async create(storeId: string, ownerId: string, createItemDto: CreateItemDto): Promise<Item> {
    // Verify store ownership
    const store = await this.storesService.findOne(storeId);
    if (store.ownerId !== ownerId) {
      throw new ForbiddenException('You can only create items for your own store');
    }

    const item = this.itemsRepository.create({
      ...createItemDto,
      storeId,
    });
    return this.itemsRepository.save(item);
  }

  async findAll(
    storeId: string,
    filters?: FilterItemsDto,
  ): Promise<Item[]> {
    const where: any = { storeId, isActive: true };

    if (filters?.category) {
      where.category = filters.category;
    }

    if (filters?.inStock !== undefined) {
      if (filters.inStock) {
        where.stockQuantity = Like('%'); // Will be refined below
      } else {
        where.stockQuantity = 0;
      }
    }

    const items = await this.itemsRepository.find({
      where,
      relations: ['store', 'shipment'],
      order: { createdAt: 'DESC' },
    });

    // Filter by stock and search
    let filtered = items;

    if (filters?.inStock === true) {
      filtered = filtered.filter((item) => item.stockQuantity > 0);
    }

    if (filters?.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.name.toLowerCase().includes(searchLower) ||
          item.description?.toLowerCase().includes(searchLower),
      );
    }

    return filtered;
  }

  async findOne(id: string): Promise<Item> {
    const item = await this.itemsRepository.findOne({
      where: { id },
      relations: ['store', 'shipment'],
    });
    if (!item) {
      throw new NotFoundException(`Item with ID ${id} not found`);
    }
    return item;
  }

  async update(id: string, ownerId: string, updateItemDto: UpdateItemDto): Promise<Item> {
    const item = await this.findOne(id);
    const store = await this.storesService.findOne(item.storeId);
    if (store.ownerId !== ownerId) {
      throw new ForbiddenException('You can only update items for your own store');
    }
    Object.assign(item, updateItemDto);
    return this.itemsRepository.save(item);
  }

  async toggleActive(id: string, ownerId: string): Promise<Item> {
    const item = await this.findOne(id);
    const store = await this.storesService.findOne(item.storeId);
    if (store.ownerId !== ownerId) {
      throw new ForbiddenException('You can only modify items for your own store');
    }
    item.isActive = !item.isActive;
    return this.itemsRepository.save(item);
  }

  async remove(id: string, ownerId: string): Promise<void> {
    const item = await this.findOne(id);
    const store = await this.storesService.findOne(item.storeId);
    if (store.ownerId !== ownerId) {
      throw new ForbiddenException('You can only delete items for your own store');
    }
    await this.itemsRepository.remove(item);
  }
}

