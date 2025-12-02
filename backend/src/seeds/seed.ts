import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { config } from 'dotenv';
import { User } from '../users/entities/user.entity';
import { Store } from '../stores/entities/store.entity';
import { Shipment } from '../shipments/entities/shipment.entity';
import { Item } from '../items/entities/item.entity';
import { Order } from '../orders/entities/order.entity';
import { OrderItem } from '../orders/entities/order-item.entity';
import { Rating } from '../ratings/entities/rating.entity';
import { DeviceToken } from '../notifications/entities/device-token.entity';
import { UserRole } from '../common/decorators/roles.decorator';

// Load environment variables
config();

// Create DataSource with all entities to ensure all relations are properly initialized
// This includes all entities that have relations to the ones we're using in the seed
const dataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [
    User,
    Store,
    Shipment,
    Item,
    Order,
    OrderItem,
    Rating,
    DeviceToken,
  ],
  synchronize: false, // Don't sync in seed script
  logging: true,
});

async function seed() {
  try {
    // Initialize connection
    await dataSource.initialize();
    console.log('✅ Database connection established');

    const userRepository = dataSource.getRepository(User);
    const storeRepository = dataSource.getRepository(Store);
    const shipmentRepository = dataSource.getRepository(Shipment);
    const itemRepository = dataSource.getRepository(Item);

    // Hash password for both users
    const passwordHash = await bcrypt.hash('Password123', 10);

    // Create or find seller user
    let sellerUser = await userRepository.findOne({
      where: { email: 'seller@example.com' },
    });

    if (!sellerUser) {
      sellerUser = userRepository.create({
        name: 'Nanda Kumar',
        email: 'seller@example.com',
        phone: '07123456789',
        passwordHash,
        role: UserRole.SELLER,
      });
      sellerUser = await userRepository.save(sellerUser);
      console.log('✅ Created seller user:', sellerUser.id);
    } else {
      console.log('ℹ️  Seller user already exists:', sellerUser.id);
    }

    // Create or find customer user
    let customerUser = await userRepository.findOne({
      where: { email: 'customer@example.com' },
    });

    if (!customerUser) {
      customerUser = userRepository.create({
        name: 'Test Customer',
        email: 'customer@example.com',
        phone: '07999999999',
        passwordHash,
        role: UserRole.CUSTOMER,
      });
      customerUser = await userRepository.save(customerUser);
      console.log('✅ Created customer user:', customerUser.id);
    } else {
      console.log('ℹ️  Customer user already exists:', customerUser.id);
    }

    // Create or find store
    let store = await storeRepository.findOne({
      where: { ownerId: sellerUser.id, name: 'Nanda Indian Groceries' },
    });

    if (!store) {
      store = storeRepository.create({
        ownerId: sellerUser.id,
        name: 'Nanda Indian Groceries',
        description: 'Authentic Indian groceries and spices',
        city: 'Derby',
        country: 'UK',
        phone: '07123456789',
        whatsAppNumber: '07123456789',
        address: '123 Market Street, Derby',
        accountName: 'Nanda Indian Groceries',
        accountNumber: '12345678',
        sortCode: '12-34-56',
        isActive: true,
      });
      store = await storeRepository.save(store);
      console.log('✅ Created store:', store.id);
    } else {
      console.log('ℹ️  Store already exists:', store.id);
    }

    // Create or find shipment
    let shipment = await shipmentRepository.findOne({
      where: { storeId: store.id, title: 'November Shipment' },
    });

    if (!shipment) {
      const arrivalDate = new Date();
      arrivalDate.setDate(arrivalDate.getDate() + 7); // 7 days from now

      shipment = shipmentRepository.create({
        storeId: store.id,
        title: 'November Shipment',
        description: 'Rice, snacks, masalas',
        arrivalDate,
        isActive: true,
      });
      shipment = await shipmentRepository.save(shipment);
      console.log('✅ Created shipment:', shipment.id);
    } else {
      console.log('ℹ️  Shipment already exists:', shipment.id);
    }

    // Create items
    const itemsData = [
      {
        name: 'Sona Masoori Rice 10kg',
        category: 'Rice',
        description: 'Premium quality Sona Masoori rice, 10kg bag',
        unitLabel: '10kg bag',
        price: 15.99,
        stockQuantity: 50,
      },
      {
        name: 'Boondi Mixture 1kg',
        category: 'Snacks',
        description: 'Delicious boondi mixture, 1kg pack',
        unitLabel: '1kg pack',
        price: 4.99,
        stockQuantity: 30,
      },
      {
        name: 'Garam Masala Powder',
        category: 'Spices',
        description: 'Authentic garam masala spice mix, 200g',
        unitLabel: '200g pack',
        price: 3.49,
        stockQuantity: 25,
      },
    ];

    const createdItems: Item[] = [];

    for (const itemData of itemsData) {
      let item = await itemRepository.findOne({
        where: {
          storeId: store.id,
          shipmentId: shipment.id,
          name: itemData.name,
        },
      });

      if (!item) {
        item = itemRepository.create({
          storeId: store.id,
          shipmentId: shipment.id,
          ...itemData,
          isActive: true,
        });
        item = await itemRepository.save(item);
        console.log(`✅ Created item: ${item.name} (${item.id})`);
      } else {
        console.log(`ℹ️  Item already exists: ${item.name} (${item.id})`);
      }
      createdItems.push(item);
    }

    // Log summary
    console.log('\n📊 Seed Summary:');
    console.log('================');
    console.log(`Seller User ID: ${sellerUser.id}`);
    console.log(`Customer User ID: ${customerUser.id}`);
    console.log(`Store ID: ${store.id}`);
    console.log(`Shipment ID: ${shipment.id}`);
    console.log(`Items Created: ${createdItems.length}`);
    createdItems.forEach((item) => {
      console.log(`  - ${item.name} (ID: ${item.id})`);
    });

    console.log('\n✅ Seed completed successfully!');
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    throw error;
  } finally {
    // Close database connection
    if (dataSource.isInitialized) {
      await dataSource.destroy();
      console.log('✅ Database connection closed');
    }
  }
}

// Run the seed function
seed()
  .then(() => {
    console.log('🎉 Seeding finished');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Seeding failed:', error);
    process.exit(1);
  });

