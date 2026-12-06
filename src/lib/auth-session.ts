import { useSyncExternalStore } from 'react';

let authenticated = false;
const listeners = new Set<() => void>();

export function setAuthenticated(value: boolean) {
  authenticated = value;
  listeners.forEach(listener => listener());
}

export function subscribeAuth(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useAuthState() {
  return useSyncExternalStore(subscribeAuth, () => authenticated, () => false);
}
