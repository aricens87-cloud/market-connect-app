# Architecture Overview

## High-Level Architecture

MarketConnect follows a client-server architecture with a mobile client (React Native/Expo) communicating with a NestJS REST API backend.

```
┌─────────────────┐         ┌─────────────────┐
│   Mobile App    │────────▶│   Backend API   │
│  (Expo/RN)      │◀────────│   (NestJS)      │
└─────────────────┘         └─────────────────┘
                                     │
                                     ▼
                            ┌─────────────────┐
                            │   PostgreSQL    │
                            │   Database      │
                            └─────────────────┘
```

## Backend Architecture

### Technology Stack
- **Framework**: NestJS (TypeScript)
- **Database**: PostgreSQL
- **ORM**: TypeORM
- **Authentication**: JWT tokens
- **API Style**: RESTful JSON APIs with versioning (`/api/v1/...`)

### Module Structure

The backend is organized into domain modules:

- **auth**: Authentication and authorization (JWT, guards)
- **users**: User management
- **stores**: Store profiles and management
- **shipments**: Stock batch/shipment management
- **items**: Product/item management
- **orders**: Order processing and management
- **ratings**: Customer ratings for stores
- **notifications**: Push notification device tokens (future: actual push delivery)

Each module contains:
- `entities/`: TypeORM entity definitions
- `dto/`: Data Transfer Objects for validation
- `*.module.ts`: NestJS module definition
- `*.service.ts`: Business logic
- `*.controller.ts`: REST endpoints

### Database Schema

#### Core Entities

- **User**: Base user table with roles (customer, seller, admin)
- **Store**: Seller store profiles with contact and bank details
- **Shipment**: Stock batches/shipments for a store
- **Item**: Products/items that belong to shipments
- **Order**: Customer orders with payment and delivery info
- **OrderItem**: Line items within an order
- **Rating**: Customer ratings for stores
- **DeviceToken**: Device tokens for push notifications

See entity definitions in `backend/src/**/entities/` for detailed schemas.

## Mobile Architecture

### Technology Stack
- **Framework**: Expo + React Native
- **Language**: TypeScript
- **Navigation**: React Navigation (Stack + Bottom Tabs)
- **HTTP Client**: Axios with interceptors for JWT
- **State Management**: React Query / Context API

### App Structure

```
mobile/
├── src/
│   ├── screens/         # Screen components
│   ├── components/      # Reusable components
│   ├── navigation/      # Navigation configuration
│   ├── api/             # API client and endpoints
│   ├── hooks/           # Custom React hooks
│   ├── types/           # TypeScript type definitions
│   └── utils/           # Utility functions
```

### User Flows

#### Customer Flow
1. **Auth**: Login/Register → Store JWT → Navigate to Home
2. **Home**: View store info, new arrivals, browse items
3. **Items**: Browse by category, search, view details
4. **Cart & Checkout**: Add items, select payment method, place order
5. **Orders**: View order history and status
6. **Rating**: Rate seller after delivery

#### Seller Flow
1. **Auth**: Seller login → Navigate to Seller Dashboard
2. **Orders**: View and manage orders, update status, mark payment
3. **Store**: View store profile and ratings
4. **Shipments/Items**: (Future UI) Manage inventory

## API Design

### Endpoint Patterns

- **Versioning**: All endpoints under `/api/v1/`
- **Authentication**: JWT token in `Authorization: Bearer <token>` header
- **Error Responses**: Structured format `{ error: { code, message, details } }`
- **Validation**: DTOs with `class-validator` decorators

### Key Endpoints

#### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login and get JWT token

#### Customer APIs
- `GET /api/v1/stores` - List active stores
- `GET /api/v1/stores/:id` - Get store details
- `GET /api/v1/stores/:id/shipments` - Get store shipments
- `GET /api/v1/stores/:id/items` - Get store items (with filters)
- `POST /api/v1/orders` - Create order
- `GET /api/v1/orders` - Get customer's orders
- `GET /api/v1/orders/:id` - Get order details
- `POST /api/v1/ratings` - Rate a store

#### Seller APIs
- `GET /api/v1/seller/orders` - Get seller's orders
- `PATCH /api/v1/seller/orders/:id/status` - Update order status
- `PATCH /api/v1/seller/orders/:id/payment` - Mark payment status
- `POST /api/v1/seller/shipments` - Create shipment
- `GET /api/v1/seller/shipments` - List shipments
- `POST /api/v1/seller/items` - Create item
- `PATCH /api/v1/seller/items/:id` - Update item

## Security

- Passwords are hashed using bcrypt
- JWT tokens for authentication
- Role-based access control (customer, seller, admin)
- Input validation via DTOs
- Environment variables for secrets (never in git)

## Future Enhancements

- Push notifications via Azure/FCM/APNs
- Online payment integration
- Multi-store following for customers
- Seller admin UI for inventory management
- Admin dashboard for platform management

