# MarketConnect Mobile App

React Native mobile application built with Expo and TypeScript for MarketConnect.

## Features

- **Authentication**: Login and registration for customers and sellers
- **Store Browsing**: Browse stores, view items, and filter by category
- **Order Management**: Place orders, view order history, and track status
- **Ratings**: Rate sellers after delivery
- **Push Notifications**: (Coming soon) Receive notifications for new stock and order updates

## Tech Stack

- **Framework**: Expo + React Native
- **Language**: TypeScript
- **Navigation**: React Navigation (Stack + Bottom Tabs)
- **HTTP Client**: Axios with interceptors
- **State Management**: Context API
- **Storage**: AsyncStorage

## Project Structure

```
mobile/
├── src/
│   ├── api/              # API client and endpoints
│   ├── components/       # Reusable components
│   ├── config/           # Configuration files
│   ├── context/          # React Context providers
│   ├── navigation/       # Navigation configuration
│   ├── screens/          # Screen components
│   │   ├── auth/         # Authentication screens
│   │   └── customer/     # Customer flow screens
│   └── types/            # TypeScript type definitions
├── App.tsx               # Main app component
└── package.json
```

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (for Mac) or Android Emulator

### Installation

```bash
cd mobile
npm install
```

### Configuration

Create a `.env` file (or update `src/config/api.ts`) with:

```
API_BASE_URL=http://localhost:3000/api/v1
```

### Running the App

```bash
# Start the Expo development server
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android

# Run on web
npm run web
```

## Development

### API Client

The API client is configured in `src/config/api.ts` and automatically attaches JWT tokens to requests.

### Authentication

Authentication state is managed via `AuthContext` (`src/context/AuthContext.tsx`). The JWT token is stored securely using AsyncStorage.

### Navigation

- **Auth Flow**: Login/Register screens
- **App Flow**: Bottom tab navigator with Home, Orders, and Account tabs
- Stack navigators are used for nested navigation

## Future Enhancements

- Cart management with persistent storage
- Seller dashboard screens
- Push notification integration
- Image uploads
- Multi-store following
- Payment integration

