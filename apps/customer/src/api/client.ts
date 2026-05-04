import axios, { type AxiosInstance } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const ACCESS_KEY = 'siboni7.customer.accessToken';
const REFRESH_KEY = 'siboni7.customer.refreshToken';

export const apiBaseUrl: string =
  (Constants.expoConfig?.extra?.apiBaseUrl as string | undefined) ??
  'http://localhost:3000/api';

let inMemoryAccess: string | null = null;

export const tokenStore = {
  async load(): Promise<{ access: string | null; refresh: string | null }> {
    const [access, refresh] = await Promise.all([
      AsyncStorage.getItem(ACCESS_KEY),
      AsyncStorage.getItem(REFRESH_KEY),
    ]);
    inMemoryAccess = access;
    return { access, refresh };
  },
  async set(access: string, refresh: string): Promise<void> {
    inMemoryAccess = access;
    await Promise.all([
      AsyncStorage.setItem(ACCESS_KEY, access),
      AsyncStorage.setItem(REFRESH_KEY, refresh),
    ]);
  },
  async clear(): Promise<void> {
    inMemoryAccess = null;
    await Promise.all([
      AsyncStorage.removeItem(ACCESS_KEY),
      AsyncStorage.removeItem(REFRESH_KEY),
    ]);
  },
};

export const api: AxiosInstance = axios.create({
  baseURL: apiBaseUrl,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  if (inMemoryAccess) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${inMemoryAccess}`;
  }
  return config;
});
