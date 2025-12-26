# NUPAL Mobile App

A React Native mobile application built with Expo, converted from the Next.js web application.

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Expo Go app on your phone (for testing)

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm start
   ```

3. **Run on your device:**
   - **Android**: `npm run android` or scan QR code with Expo Go
   - **iOS**: `npm run ios` or scan QR code with Expo Go
   - **Web**: `npm run web`

## 📱 Features

- ✅ Bottom navigation bar (Dashboard, Chatbot, Career Hub, Home)
- ✅ Chat interface with message history
- ✅ Home screen with menu
- ✅ Login screen
- ✅ Responsive design for mobile devices

## 📁 Project Structure

```
NUPAL-Mobile/
├── src/
│   ├── screens/          # Screen components
│   │   ├── HomeScreen.tsx
│   │   ├── DashboardScreen.tsx
│   │   ├── ChatScreen.tsx
│   │   ├── CareerHubScreen.tsx
│   │   ├── LoginScreen.tsx
│   │   ├── AboutScreen.tsx
│   │   └── ContactScreen.tsx
│   ├── components/       # Reusable components
│   │   └── navigation/
│   │       └── BottomTabBar.tsx
│   └── navigation/       # Navigation setup
│       └── AppNavigator.tsx
├── App.tsx               # Main app entry point
├── app.json              # Expo configuration
└── package.json
```

## 🛠️ Tech Stack

- **Expo** - React Native framework
- **React Navigation** - Navigation library
- **TypeScript** - Type safety
- **Lucide React Native** - Icons

## 📝 Next Steps

- [ ] Add authentication with AsyncStorage
- [ ] Implement chat history persistence
- [ ] Add more screens and features
- [ ] Style improvements
- [ ] Add swipe gestures
- [ ] Profile menu implementation

## 🎯 Running the App

1. Make sure you have Expo Go installed on your phone
2. Run `npm start`
3. Scan the QR code with:
   - **Android**: Expo Go app
   - **iOS**: Camera app (will open Expo Go)

## 📄 License

© 2025 NU PAL. All rights reserved.


