import AsyncStorage from '@react-native-async-storage/async-storage';
import { setAuthenticated } from './auth-session';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL || 'http://localhost:4000').replace(/\/$/, '');
const TOKEN_KEY = 'catholiclife_auth_token';

export async function saveToken(token: string) { await AsyncStorage.setItem(TOKEN_KEY, token); setAuthenticated(true); }
export async function getToken() { return AsyncStorage.getItem(TOKEN_KEY); }
export async function clearToken() { await AsyncStorage.removeItem(TOKEN_KEY); setAuthenticated(false); }

export async function apiRequest<T = any>(path: string, options: RequestInit = {}, authenticated = true): Promise<T> {
  const token = authenticated ? await getToken() : null;
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) },
    });
  } catch {
    throw new Error(`Cannot reach Catholic Life server at ${API_URL}. Start the backend or set EXPO_PUBLIC_API_URL to your deployed HTTPS API address.`);
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || `Request failed (${response.status}).`) as Error & { status?: number };
    error.status = response.status;
    throw error;
  }
  return data as T;
}
