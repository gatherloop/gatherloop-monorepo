import axios, { AxiosError, AxiosInstance } from 'axios';
import { registerSessionRefresh } from './sessionRefresh';

const unauthorized = () => ({ response: { status: 401 } });

const setup = (refreshSession: () => Promise<unknown>, validToken = 'new') => {
  let token = 'old';
  const requests: { url?: string; token: string; data: unknown }[] = [];
  const axiosInstance: AxiosInstance = axios.create({
    adapter: async (config) => {
      const sentToken = token;
      requests.push({ url: config.url, token: sentToken, data: config.data });
      await Promise.resolve();
      const status = sentToken === validToken ? 200 : 401;
      const response = {
        status,
        data: { url: config.url },
        statusText: '',
        headers: {},
        config,
      };
      if (status === 401) {
        throw new AxiosError('401', undefined, config, null, response);
      }
      return response;
    },
  });
  const refresh = jest.fn(async () => {
    await refreshSession();
    token = 'new';
  });
  const onSessionExpired = jest.fn();
  const unregister = registerSessionRefresh(axiosInstance, {
    refreshSession: refresh,
    onSessionExpired,
  });
  return { axiosInstance, refresh, onSessionExpired, requests, unregister };
};

describe('registerSessionRefresh', () => {
  it('refreshes and retries the request with the same body', async () => {
    const { axiosInstance, requests } = setup(() => Promise.resolve());

    const response = await axiosInstance.post('/products', { name: 'Kopi' });

    expect(response.data).toEqual({ url: '/products' });
    expect(requests).toEqual([
      { url: '/products', token: 'old', data: '{"name":"Kopi"}' },
      { url: '/products', token: 'new', data: '{"name":"Kopi"}' },
    ]);
  });

  it('shares one refresh between requests that fail together', async () => {
    const { axiosInstance, refresh } = setup(() => Promise.resolve());

    await Promise.all([
      axiosInstance.get('/products'),
      axiosInstance.get('/wallets'),
      axiosInstance.get('/budgets'),
    ]);

    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('ends the session once when the refresh token is rejected', async () => {
    const { axiosInstance, onSessionExpired, requests } = setup(() =>
      Promise.reject(unauthorized())
    );

    const results = await Promise.allSettled([
      axiosInstance.get('/products'),
      axiosInstance.get('/wallets'),
    ]);

    expect(results.map(({ status }) => status)).toEqual([
      'rejected',
      'rejected',
    ]);
    expect(onSessionExpired).toHaveBeenCalledTimes(1);
    expect(requests).toHaveLength(2);
  });

  it('keeps the session when the refresh fails for another reason', async () => {
    const { axiosInstance, onSessionExpired } = setup(() =>
      Promise.reject(new Error('Network Error'))
    );

    await expect(axiosInstance.get('/products')).rejects.toMatchObject({
      response: { status: 401 },
    });
    expect(onSessionExpired).not.toHaveBeenCalled();
  });

  it('retries only once', async () => {
    const { axiosInstance, refresh, requests } = setup(
      () => Promise.resolve(),
      'never'
    );

    await expect(axiosInstance.get('/products')).rejects.toBeInstanceOf(
      AxiosError
    );
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(requests).toHaveLength(2);
  });

  it('does not refresh for the auth endpoints', async () => {
    const { axiosInstance, refresh } = setup(() => Promise.resolve());

    await expect(axiosInstance.post('/auth/refresh')).rejects.toBeInstanceOf(
      AxiosError
    );
    expect(refresh).not.toHaveBeenCalled();
  });

  it('stops refreshing once unregistered', async () => {
    const { axiosInstance, refresh, unregister } = setup(() =>
      Promise.resolve()
    );
    unregister();

    await expect(axiosInstance.get('/products')).rejects.toBeInstanceOf(
      AxiosError
    );
    expect(refresh).not.toHaveBeenCalled();
  });
});
