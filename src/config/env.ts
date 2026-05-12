import { Platform } from 'react-native';

export const API_CONFIG = {
  // Production Azure backend — works on any network
  // Local dev: http://192.168.100.7:5009
  BASE_URL: 'https://nupal-b9cdhnbpcwcvg6hd.uaenorth-01.azurewebsites.net',
};

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'nupal_auth_token',
  AUTH_USER: 'nupal_auth_user',
};

export const MOBILE_CONFIG = {
  API_BASE_URL: API_CONFIG.BASE_URL,

  // Mobile-only features
  ENABLE_PUSH_NOTIFICATIONS: false,
  ENABLE_BIOMETRIC_AUTH: false,
};
