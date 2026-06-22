# Quick Start Guide

## 🚀 Get Started in 3 Steps

### Step 1: Update API Configuration
Edit `src/config/env.ts`:

```typescript
BASE_URL: __DEV__ 
  ? 'http://172.21.176.1:5009'  // ✅ Already configured for physical device
  // OR 'http://10.0.2.2:5009'  // Android Emulator
  // OR 'http://localhost:5009'  // iOS Simulator
  : 'https://your-production-api.com',
```

**Note**: The IP address is already set to `172.21.176.1` for physical device testing.

### Step 2: Start Backend
```bash
cd NUPAL-Core-Services
dotnet run --project NUPAL.Core.Api/NUPAL.Core.Api.csproj
```

Backend should run on: `http://localhost:5009`

### Step 3: Start Mobile App
```bash
cd NUPAL-Mobile-Frontend
npm install  # If first time
npm start
```

Then:
- Press `a` for Android
- Press `i` for iOS
- Scan QR code with Expo Go app

## 🧪 Test Credentials

Use a student account from your MongoDB database:
- Email: `student@example.com` (use real email from DB)
- Password: `password123` (use real password from DB)

## ✅ Quick Test

1. **Login** → Should navigate to Dashboard
2. **Dashboard** → Should show student stats
3. **Career Hub** → Search "software" → Should show jobs
4. **Contact** → Submit form → Should show success
5. **Chat** → Send message → Should show mock response

## 🐛 Troubleshooting

### "Network request failed"
- Check API URL in `env.ts`
- Ensure backend is running
- For physical device: use computer IP

### "401 Unauthorized"
- Token expired → Logout and login again
- Check backend JWT configuration

### Jobs not loading
- Backend scraping may take time
- Check backend logs

---

**Need Help?** See `PRE_FLIGHT_CHECK.md` for detailed troubleshooting.
