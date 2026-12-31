// eslint-disable-next-line @nx/enforce-module-boundaries
import { authRefresh, axiosInstance } from '../../../../api-contract/src';
import { registerSessionRefresh } from './sessionRefresh';

export const getStoredAuthToken = (): Promise<string | null> =>
  Promise.resolve(null);

export const setStoredAuthToken = (_token: string): Promise<void> =>
  Promise.resolve();

export const registerAuthTokenInterceptor = (
  onSessionExpired: () => void
): (() => void) =>
  registerSessionRefresh(axiosInstance, {
    refreshSession: () => authRefresh(),
    onSessionExpired,
  });
