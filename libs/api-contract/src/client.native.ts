import Config from 'react-native-config';
import { createAxiosClient } from './createAxiosClient';

export type { RequestConfig, ResponseConfig } from './createAxiosClient';

const browserBaseUrl =
  process.env['NEXT_PUBLIC_API_PROXY_BASE_URL'] ??
  process.env['EXPO_PUBLIC_API_BASE_URL'] ??
  Config['API_BASE_URL'];

const serverBaseUrl =
  process.env['API_INTERNAL_BASE_URL'] ??
  process.env['NEXT_PUBLIC_API_BASE_URL'] ??
  browserBaseUrl;

export const { axiosInstance, axiosClient } = createAxiosClient(
  typeof window === 'undefined' ? serverBaseUrl : browserBaseUrl
);

export default axiosClient;
