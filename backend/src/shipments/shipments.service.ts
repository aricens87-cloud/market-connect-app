import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Shipment } from './entities/shipment.entity';
import { CreateShipmentDto } from './dto/create-shipment.dto';
import { UpdateShipmentDto } from './dto/update-shipment.dto';
import { StoresService } from '../stores/stores.service';

@Injectable()
export class ShipmentsService {
  constructor(
    @InjectRepository(Shipment)
    private shipmentsRepository: Repository<Shipment>,
    private storesService: StoresService,
  ) {}

  async create(storeId: string, ownerId: string, createShipmentDto: CreateShipmentDto): Promise<Shipment> {
    // Verify store ownership
    const store = await this.storesService.findOne(storeId);
    if (store.ownerId !== ownerId) {
      throw new ForbiddenException('You can only create shipments for your own store');
    }

    const shipment = this.shipmentsRepository.create({
      ...createShipmentDto,
      storeId,
    });
    return this.shipmentsRepository.save(shipment);
  }

  async findAll(storeId?: string, activeOnly: boolean = true): Promise<Shipment[]> {
    const where: any = {};
    if (storeId) {
      where.storeId = storeId;
    }
    if (activeOnly) {
      where.isActive = true;
    }
    return this.shipmentsRepository.find({
      where,
      relations: ['store'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Shipment> {
    const shipment = await this.shipmentsRepository.findOne({
      where: { id },
      relations: ['store'],
    });
    if (!shipment) {
      throw new NotFoundException(`Shipment with ID ${id} not found`);
    }
    return shipment;
  }

  async update(id: string, ownerId: string, updateShipmentDto: UpdateShipmentDto): Promise<Shipment> {
    const shipment = await this.findOne(id);
    const store = await this.storesService.findOne(shipment.storeId);
    if (store.ownerId !== ownerId) {
      throw new ForbiddenException('You can only update shipments for your own store');
    }
    Object.assign(shipment, updateShipmentDto);
    return this.shipmentsRepository.save(shipment);
  }

  async remove(id: string, ownerId: string): Promise<void> {
    const shipment = await this.findOne(id);
    const store = await this.storesService.findOne(shipment.storeId);
    if (store.ownerId !== ownerId) {
      throw new ForbiddenException('You can only delete shipments for your own store');
    }
    await this.shipmentsRepository.remove(shipment);
  }
}

