import AsyncStorage from '@react-native-async-storage/async-storage';

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || 'http://localhost:4000';

const TOKEN_KEY = 'catholiclife_auth_token';

export type CatholicUser = {
  id: number;
  phone: string;
  full_name: string | null;
  email: string | null;
  country: string | null;
  phone_verified_at?: string;
};

export async function saveToken(token: string) {
  await AsyncStorage.setItem(TOKEN_KEY, token);
}

export async function getToken() {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function clearToken() {
  await AsyncStorage.removeItem(TOKEN_KEY);
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  authenticated = false
): Promise<T> {
  const token = authenticated ? await getToken() : null;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'The request could not be completed.');
  }

  return data as T;
}


export type NovenaProgress = {
  novena_key: string;
  start_date: string;
  completed_days: number[];
};

export type DailyPrayerProgress = {
  prayer_key: 'morning' | 'afternoon' | 'evening' | 'night';
  completed_on: string;
};

export async function getNovenaProgress() {
  return apiRequest<{ progress: NovenaProgress[] }>(
    '/api/me/novena-progress', {}, true
  );
}

export async function saveNovenaProgress(
  novenaKey: string,
  startDate: string,
  completedDays: number[]
) {
  return apiRequest<{ progress: NovenaProgress }>(
    `/api/me/novena-progress/${encodeURIComponent(novenaKey)}`,
    {
      method: 'PUT',
      body: JSON.stringify({
        start_date: startDate,
        completed_days: completedDays
      })
    },
    true
  );
}

export async function getDailyPrayerProgress(date: string) {
  return apiRequest<{ completed: DailyPrayerProgress[] }>(
    `/api/me/prayer-progress?date=${encodeURIComponent(date)}`,
    {}, true
  );
}

export async function saveDailyPrayerProgress(
  prayerKey: DailyPrayerProgress['prayer_key'],
  date: string,
  completed: boolean
) {
  return apiRequest(
    `/api/me/prayer-progress/${prayerKey}`,
    {
      method: 'PUT',
      body: JSON.stringify({
        completed_on: date,
        completed
      })
    },
    true
  );
}

export async function getCommunityIntentions() {
  return apiRequest<{ intentions: Array<{
    id: number;
    category: string;
    name: string;
    message: string;
    anonymous: boolean;
    prayers: number;
    created_at: string;
  }> }>('/api/intentions');
}

export async function submitCommunityIntention(input: {
  category: string;
  name?: string;
  message: string;
  anonymous: boolean;
}) {
  return apiRequest('/api/intentions', {
    method: 'POST',
    body: JSON.stringify(input)
  }, true);
}

export async function prayForCommunityIntention(id: number) {
  return apiRequest<{ prayed: boolean; already_prayed: boolean; prayers: number }>(
    `/api/intentions/${id}/pray`,
    { method: 'POST' },
    true
  );
}
