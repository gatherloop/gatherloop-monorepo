import { test as base, expect } from '@playwright/test';
import { isAxiosError } from 'axios';
import { authLogin, axiosInstance } from '@gatherloop-pos/api-contract';
import { getE2ECredentials } from './utils/credentials';

const toReadableApiError = (error: unknown): never => {
  if (!isAxiosError(error)) throw error;
  const method = error.config?.method?.toUpperCase();
  const url = error.config?.url;
  const status = error.response?.status ?? error.code;
  const body = JSON.stringify(error.response?.data);
  throw new Error(`${method} ${url} failed: ${status} ${body}`);
};

const ACCESS_TOKEN_REUSE_MS = 5 * 60 * 1000;

const createAccessTokenProvider = () => {
  let accessToken: Promise<string> | undefined;
  let requestedAt = 0;

  return () => {
    if (!accessToken || Date.now() - requestedAt > ACCESS_TOKEN_REUSE_MS) {
      requestedAt = Date.now();
      accessToken = authLogin(getE2ECredentials()).then(({ data }) => data);
    }
    return accessToken;
  };
};

export const test = base.extend<object, { apiClient: void }>({
  apiClient: [
    // eslint-disable-next-line no-empty-pattern -- Playwright requires a destructured first argument
    async ({}, use, workerInfo) => {
      axiosInstance.defaults.baseURL = `${String(
        workerInfo.project.use.baseURL
      ).replace(/\/$/, '')}/api`;
      axiosInstance.interceptors.response.use(undefined, toReadableApiError);

      const getAccessToken = createAccessTokenProvider();
      axiosInstance.interceptors.request.use(async (config) => {
        if (config.url !== '/auth/login') {
          config.headers.set(
            'Authorization',
            `Bearer ${await getAccessToken()}`
          );
        }
        return config;
      });

      await use();
    },
    { scope: 'worker', auto: true },
  ],
});

export { expect };
