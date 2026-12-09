import {
  RequestConfig as SwaggerRequestConfig,
  ResponseConfig as SwaggerResponseConfig,
} from '@kubb/swagger-client/client';
import axios, { AxiosError } from 'axios';

export type ResponseConfig<T> = SwaggerResponseConfig<T>;

export type RequestConfig<T = unknown> = SwaggerRequestConfig<T> & {
  withCredentials?: boolean;
};

export const createAxiosClient = (baseURL: string | undefined) => {
  const axiosInstance = axios.create({ baseURL });

  const axiosClient = async <TData, TError = unknown, TVariables = unknown>(
    config: RequestConfig<TVariables>
  ): Promise<ResponseConfig<TData>> =>
    axiosInstance
      .request<TData, ResponseConfig<TData>>({
        ...config,
        withCredentials:
          config.withCredentials ??
          axiosInstance.defaults.withCredentials ??
          true,
      })
      .catch((e: AxiosError<TError>) => {
        throw e;
      });

  return { axiosInstance, axiosClient };
};
