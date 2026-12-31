import type { AxiosInstance, InternalAxiosRequestConfig } from 'axios';

type SessionRequestConfig = InternalAxiosRequestConfig & {
  isRetryAfterRefresh?: boolean;
};

export type SessionRefreshParams = {
  refreshSession: () => Promise<unknown>;
  onSessionExpired: () => unknown;
};

export const registerSessionRefresh = (
  axiosInstance: AxiosInstance,
  { refreshSession, onSessionExpired }: SessionRefreshParams
): (() => void) => {
  let ongoingRefresh: Promise<unknown> | null = null;

  const refreshOnce = () => {
    ongoingRefresh ??= refreshSession()
      .catch(async (error) => {
        if (error?.response?.status === 401) {
          await onSessionExpired();
        }
        throw error;
      })
      .finally(() => {
        ongoingRefresh = null;
      });
    return ongoingRefresh;
  };

  const interceptorId = axiosInstance.interceptors.response.use(
    undefined,
    async (error) => {
      const config: SessionRequestConfig | undefined = error?.config;
      const canRefresh =
        error?.response?.status === 401 &&
        config &&
        !config.isRetryAfterRefresh &&
        !config.url?.startsWith('/auth/');

      if (!canRefresh) throw error;

      try {
        await refreshOnce();
      } catch {
        throw error;
      }

      const retryConfig: SessionRequestConfig = {
        ...config,
        isRetryAfterRefresh: true,
      };
      return axiosInstance.request(retryConfig);
    }
  );

  return () => axiosInstance.interceptors.response.eject(interceptorId);
};
