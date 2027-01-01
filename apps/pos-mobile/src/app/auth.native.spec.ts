// eslint-disable-next-line @nx/enforce-module-boundaries
import { ApiAuthRepository } from '../../../../libs/ui/src/data/api/auth.native';
import {
  getRefreshTokenHeader,
  getStoredAuthToken,
  getStoredUserInfo,
  subscribeToStoredUserInfo,
  registerAuthTokenInterceptor,
  // eslint-disable-next-line @nx/enforce-module-boundaries
} from '../../../../libs/ui/src/data/api/authToken.native';

// eslint-disable-next-line @nx/enforce-module-boundaries
import { axiosInstance } from '../../../../libs/api-contract/src/client';

const mockAuthLogin = jest.fn();
const mockAuthLogout = jest.fn();
const mockAuthRefresh = jest.fn();

jest.mock('../../../../libs/api-contract/src', () => ({
  authLogin: (...args: unknown[]) => mockAuthLogin(...args),
  authLogout: (...args: unknown[]) => mockAuthLogout(...args),
  authRefresh: (...args: unknown[]) => mockAuthRefresh(...args),
}));

jest.mock('../../../../libs/api-contract/src/client', () => ({
  axiosInstance: {
    defaults: {},
    request: jest.fn(),
    interceptors: {
      request: { use: jest.fn(() => 1), eject: jest.fn() },
      response: { use: jest.fn(() => 1), eject: jest.fn() },
    },
  },
}));

describe('ApiAuthRepository (native)', () => {
  beforeEach(() => {
    mockAuthLogin.mockReset();
    mockAuthLogout.mockReset();
  });

  it('persists the token returned by the login response', async () => {
    mockAuthLogin.mockResolvedValue({ data: 'jwt-token' });
    const repository = new ApiAuthRepository();

    await repository.login({ username: 'admin', password: 'secret' });

    await expect(getStoredAuthToken()).resolves.toBe('jwt-token');
  });

  it('clears the stored token once logout succeeds', async () => {
    mockAuthLogin.mockResolvedValue({ data: 'jwt-token' });
    mockAuthLogout.mockResolvedValue({ data: { success: true } });
    const repository = new ApiAuthRepository();
    await repository.login({ username: 'admin', password: 'secret' });

    await repository.logout();

    await expect(getStoredAuthToken()).resolves.toBeNull();
  });

  it('keeps the stored token when the logout request fails', async () => {
    mockAuthLogin.mockResolvedValue({ data: 'jwt-token' });
    mockAuthLogout.mockRejectedValue(new Error('network error'));
    const repository = new ApiAuthRepository();
    await repository.login({ username: 'admin', password: 'secret' });

    await expect(repository.logout()).rejects.toThrow();

    await expect(getStoredAuthToken()).resolves.toBe('jwt-token');
  });
});

const createUserInfo = (permissions: string[]) => ({
  id: 1,
  username: 'kasir',
  name: 'Kasir',
  role: { id: 2, name: 'Cashier', isSuperAdmin: false },
  permissions,
});

describe('registerAuthTokenInterceptor', () => {
  const failWith401 = () => {
    const [, onRejected] = jest
      .mocked(axiosInstance.interceptors.response.use)
      .mock.calls.at(-1) as unknown as [
      undefined,
      (error: unknown) => Promise<unknown>
    ];
    return onRejected({
      response: { status: 401 },
      config: { url: '/products' },
    });
  };

  const login = () => {
    mockAuthLogin.mockResolvedValue({
      data: 'old',
      refreshToken: 'refresh',
      userInfo: createUserInfo(['product.view']),
    });
    return new ApiAuthRepository().login({ username: 'a', password: 'b' });
  };

  it('refreshes with the stored refresh token and retries', async () => {
    await login();
    expect(mockAuthLogin).toHaveBeenCalledWith(
      expect.objectContaining({ includeRefreshToken: true })
    );
    const userInfo = createUserInfo(['product.view', 'wallet.view']);
    mockAuthRefresh.mockResolvedValue({ data: 'new', userInfo });
    const onUserInfoChange = jest.fn();
    const unsubscribe = subscribeToStoredUserInfo(onUserInfoChange);
    const onSessionExpired = jest.fn();
    registerAuthTokenInterceptor(onSessionExpired);

    await failWith401();

    expect(mockAuthRefresh).toHaveBeenCalledWith({
      'X-Refresh-Token': 'refresh',
    });
    await expect(getStoredAuthToken()).resolves.toBe('new');
    await expect(getStoredUserInfo()).resolves.toEqual(userInfo);
    expect(onUserInfoChange).toHaveBeenCalledWith(userInfo);
    unsubscribe();
    expect(axiosInstance.request).toHaveBeenCalledTimes(1);
    expect(onSessionExpired).not.toHaveBeenCalled();
  });

  it('forgets the session when the refresh token is rejected', async () => {
    await login();
    mockAuthRefresh.mockRejectedValue({ response: { status: 401 } });
    const onSessionExpired = jest.fn();
    registerAuthTokenInterceptor(onSessionExpired);

    await expect(failWith401()).rejects.toBeDefined();

    await expect(getStoredAuthToken()).resolves.toBeNull();
    await expect(getRefreshTokenHeader()).resolves.toEqual({});
    await expect(getStoredUserInfo()).resolves.toBeNull();
    expect(onSessionExpired).toHaveBeenCalledTimes(1);
  });

  it('returns an unregister function', () => {
    const unregister = registerAuthTokenInterceptor(jest.fn());
    expect(typeof unregister).toBe('function');
    unregister();
  });
});
