import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Store } from './entities/store.entity';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';

@Injectable()
export class StoresService {
  constructor(
    @InjectRepository(Store)
    private storesRepository: Repository<Store>,
  ) {}

  async create(ownerId: string, createStoreDto: CreateStoreDto): Promise<Store> {
    const store = this.storesRepository.create({
      ...createStoreDto,
      ownerId,
    });
    return this.storesRepository.save(store);
  }

  async findAll(activeOnly: boolean = true): Promise<Store[]> {
    const where = activeOnly ? { isActive: true } : {};
    return this.storesRepository.find({
      where,
      relations: ['owner'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Store> {
    const store = await this.storesRepository.findOne({
      where: { id },
      relations: ['owner'],
    });
    if (!store) {
      throw new NotFoundException(`Store with ID ${id} not found`);
    }
    return store;
  }

  async findByOwner(ownerId: string): Promise<Store[]> {
    return this.storesRepository.find({
      where: { ownerId },
      order: { createdAt: 'DESC' },
    });
  }

  async update(id: string, ownerId: string, updateStoreDto: UpdateStoreDto): Promise<Store> {
    const store = await this.findOne(id);
    if (store.ownerId !== ownerId) {
      throw new ForbiddenException('You can only update your own store');
    }
    Object.assign(store, updateStoreDto);
    return this.storesRepository.save(store);
  }

  async remove(id: string, ownerId: string): Promise<void> {
    const store = await this.findOne(id);
    if (store.ownerId !== ownerId) {
      throw new ForbiddenException('You can only delete your own store');
    }
    await this.storesRepository.remove(store);
  }
}

