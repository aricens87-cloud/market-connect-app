import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DeviceToken, Platform } from './entities/device-token.entity';
import { RegisterDeviceTokenDto } from './dto/register-device-token.dto';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(DeviceToken)
    private deviceTokensRepository: Repository<DeviceToken>,
  ) {}

  async registerToken(userId: string, registerDto: RegisterDeviceTokenDto): Promise<DeviceToken> {
    // Check if token already exists
    let deviceToken = await this.deviceTokensRepository.findOne({
      where: { token: registerDto.token },
    });

    if (deviceToken) {
      // Update user if different
      if (deviceToken.userId !== userId) {
        deviceToken.userId = userId;
        deviceToken = await this.deviceTokensRepository.save(deviceToken);
      }
      return deviceToken;
    }

    // Create new token
    deviceToken = this.deviceTokensRepository.create({
      userId,
      platform: registerDto.platform,
      token: registerDto.token,
    });

    return this.deviceTokensRepository.save(deviceToken);
  }

  async getTokensForUser(userId: string): Promise<DeviceToken[]> {
    return this.deviceTokensRepository.find({
      where: { userId },
    });
  }

  async getTokensForStore(storeOwnerId: string): Promise<DeviceToken[]> {
    // Get all device tokens for users who follow this store
    // For MVP, this is a placeholder - in full implementation, you'd query based on store follows
    // For now, return empty array
    return [];
  }

  async prepareNotification(
    userIds: string[],
    title: string,
    body: string,
  ): Promise<void> {
    // Placeholder: In full implementation, this would:
    // 1. Get device tokens for all userIds
    // 2. Send push notifications via FCM/APNs
    // 3. Log notification intent
    console.log(`Preparing notification for users: ${userIds.join(', ')}`);
    console.log(`Title: ${title}, Body: ${body}`);
  }

  async notifyNewShipment(storeId: string, shipmentTitle: string): Promise<void> {
    // Placeholder: Get all customers who follow this store and notify them
    // For MVP, we'll just log the intent
    console.log(`New shipment notification for store ${storeId}: ${shipmentTitle}`);
  }

  async notifyOrderUpdate(orderId: string, status: string): Promise<void> {
    // Placeholder: Notify customer about order status update
    console.log(`Order ${orderId} status update: ${status}`);
  }
}

