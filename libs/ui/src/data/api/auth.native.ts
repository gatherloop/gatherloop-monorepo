// eslint-disable-next-line @nx/enforce-module-boundaries
import { authLogin, authLogout } from '../../../../api-contract/src';
import { AuthRepository } from '../../domain';
import {
  clearStoredSession,
  getRefreshTokenHeader,
  setStoredAuthToken,
  setStoredRefreshToken,
} from './authToken.native';

export class ApiAuthRepository implements AuthRepository {
  login: AuthRepository['login'] = async (authLoginForm) => {
    const { data, refreshToken } = await authLogin({
      ...authLoginForm,
      includeRefreshToken: true,
    });
    await setStoredAuthToken(data);
    if (refreshToken) {
      await setStoredRefreshToken(refreshToken);
    }
  };
  logout: AuthRepository['logout'] = async () => {
    await authLogout(await getRefreshTokenHeader());
    await clearStoredSession();
  };
}
