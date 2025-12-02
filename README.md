# MarketConnect App

A production-ready monorepo for a mobile + backend system designed to replace chaotic WhatsApp text ordering for small import/sales businesses.

## Project Overview

MarketConnect helps sellers (e.g., Indian grocery stores) manage their inventory and orders through a clean mobile app, replacing manual WhatsApp-based ordering. Customers receive notifications when new stock arrives, browse items, place orders, and rate sellers.

## Monorepo Structure

```
marketconnect-app/
├── backend/          # NestJS API with TypeScript, PostgreSQL, TypeORM
├── mobile/           # Expo React Native app with TypeScript
├── docs/             # Architecture diagrams and API documentation
└── infra/            # Infrastructure as Code and deployment scripts
```

## Tech Stack

### Backend
- **Framework**: NestJS (TypeScript)
- **Database**: PostgreSQL (target: Azure Database for PostgreSQL)
- **ORM**: TypeORM
- **Auth**: JWT-based authentication
- **Docs**: Swagger/OpenAPI

### Mobile
- **Framework**: Expo + React Native
- **Language**: TypeScript
- **Navigation**: React Navigation (stack + bottom tabs)
- **HTTP Client**: Axios
- **State Management**: React Query / Context API

## Getting Started

### Prerequisites
- Node.js 18+ and npm/yarn
- PostgreSQL 12+
- Expo CLI (for mobile development)

### Backend Setup
```bash
cd backend
npm install
cp .env.example .env  # Configure database and JWT secrets
npm run migration:run
npm run start:dev
```

### Mobile Setup
```bash
cd mobile
npm install
cp .env.example .env  # Configure API base URL
npm start
```

## User Roles

- **Customer (Buyer)**: Browse items, place orders, rate sellers
- **Seller**: Manage store, shipments, items, and orders
- **Platform Admin**: Approve/block seller accounts

## Documentation

See [docs/architecture-overview.md](docs/architecture-overview.md) for detailed architecture documentation.

