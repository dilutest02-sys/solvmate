import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { resolveApiOrigin } from '@/lib/http/api-origin';

export const CLERK_PUBLISHABLE_KEY =
  process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim() ?? '';

export const isClerkConfigured = CLERK_PUBLISHABLE_KEY.length > 0;

/** Web is same-origin. Native production requires an explicit HTTPS API origin. */
export function getApiOrigin(): string {
  return resolveApiOrigin({
    platform: Platform.OS === 'web' ? 'web' : 'native',
    development: typeof __DEV__ !== 'undefined' && __DEV__,
    configuredOrigin: process.env.EXPO_PUBLIC_API_ORIGIN,
    devServerHost: Constants.expoConfig?.hostUri,
  });
}

export function resolveApiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${getApiOrigin()}${normalizedPath}`;
}
