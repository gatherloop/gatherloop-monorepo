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

export const test = base.extend<object, { apiClient: void }>({
  apiClient: [
    // eslint-disable-next-line no-empty-pattern -- Playwright requires a destructured first argument
    async ({}, use, workerInfo) => {
      axiosInstance.defaults.baseURL = `${String(
        workerInfo.project.use.baseURL
      ).replace(/\/$/, '')}/api`;
      axiosInstance.interceptors.response.use(undefined, toReadableApiError);

      const { data: token } = await authLogin(getE2ECredentials());
      axiosInstance.defaults.headers.common[
        'Authorization'
      ] = `Bearer ${token}`;

      await use();
    },
    { scope: 'worker', auto: true },
  ],
});

export { expect };
