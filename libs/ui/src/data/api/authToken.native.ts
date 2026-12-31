import AsyncStorage from '@react-native-async-storage/async-storage';
// eslint-disable-next-line @nx/enforce-module-boundaries
import { authRefresh } from '../../../../api-contract/src';
// eslint-disable-next-line @nx/enforce-module-boundaries
import { axiosInstance } from '../../../../api-contract/src/client';
import { parseUserInfo, UserInfo } from '../../domain';
import { registerSessionRefresh } from './sessionRefresh';

const AUTH_TOKEN_STORAGE_KEY = 'gl_auth_token';
const REFRESH_TOKEN_STORAGE_KEY = 'gl_refresh_token';
const USER_INFO_STORAGE_KEY = 'gl_user_info';

type UserInfoListener = (userInfo: UserInfo | null) => void;

const userInfoListeners = new Set<UserInfoListener>();

export const getStoredAuthToken = (): Promise<string | null> =>
  AsyncStorage.getItem(AUTH_TOKEN_STORAGE_KEY);

export const setStoredAuthToken = (token: string): Promise<void> =>
  AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);

export const setStoredRefreshToken = (refreshToken: string): Promise<void> =>
  AsyncStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, refreshToken);

export const getRefreshTokenHeader = async (): Promise<{
  'X-Refresh-Token'?: string;
}> => {
  const refreshToken = await AsyncStorage.getItem(REFRESH_TOKEN_STORAGE_KEY);
  return refreshToken ? { 'X-Refresh-Token': refreshToken } : {};
};

export const getStoredUserInfo = async (): Promise<UserInfo | null> =>
  parseUserInfo((await AsyncStorage.getItem(USER_INFO_STORAGE_KEY)) ?? '');

export const setStoredUserInfo = async (userInfo: unknown): Promise<void> => {
  const json = JSON.stringify(userInfo);
  await AsyncStorage.setItem(USER_INFO_STORAGE_KEY, json);
  userInfoListeners.forEach((onChange) => onChange(parseUserInfo(json)));
};

export const subscribeToStoredUserInfo = (
  onChange: UserInfoListener
): (() => void) => {
  userInfoListeners.add(onChange);
  return () => userInfoListeners.delete(onChange);
};

export const clearStoredSession = async (): Promise<void> => {
  await AsyncStorage.multiRemove([
    AUTH_TOKEN_STORAGE_KEY,
    REFRESH_TOKEN_STORAGE_KEY,
    USER_INFO_STORAGE_KEY,
  ]);
  userInfoListeners.forEach((onChange) => onChange(null));
};

export const registerAuthTokenInterceptor = (
  onSessionExpired: () => void
): (() => void) => {
  axiosInstance.defaults.withCredentials = false;

  const interceptorId = axiosInstance.interceptors.request.use(
    async (config) => {
      const token = await getStoredAuthToken();
      if (token) {
        config.headers.set('Authorization', `Bearer ${token}`);
      }
      return config;
    }
  );

  const unregisterSessionRefresh = registerSessionRefresh(axiosInstance, {
    refreshSession: async () => {
      const { data, userInfo } = await authRefresh(
        await getRefreshTokenHeader()
      );
      await setStoredAuthToken(data);
      await setStoredUserInfo(userInfo);
    },
    onSessionExpired: async () => {
      await clearStoredSession();
      onSessionExpired();
    },
  });

  return () => {
    axiosInstance.interceptors.request.eject(interceptorId);
    unregisterSessionRefresh();
  };
};
