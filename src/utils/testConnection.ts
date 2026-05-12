// src/utils/testConnection.ts
import { API_CONFIG } from '../config/env';

export const testBackendConnection = async () => {
  try {
    console.log('Testing backend connection...');
    console.log('Backend URL:', API_CONFIG.BASE_URL);

    // Test: Check if backend is running
    const response = await fetch(`${API_CONFIG.BASE_URL}/api/jobs?what=software`);
    console.log('Backend status:', response.status);

    if (response.ok) {
      const jobs = await response.json();
      console.log('Jobs found:', jobs.length);
      return { success: true, jobs: jobs.length };
    } else {
      console.log('Backend error:', await response.text());
      return { success: false, error: response.status };
    }
  } catch (error: any) {
    console.error('Backend connection failed:', error.message);
    return { success: false, error: error.message };
  }
};