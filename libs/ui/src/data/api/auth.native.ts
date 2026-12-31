// eslint-disable-next-line @nx/enforce-module-boundaries
import { authLogin, authLogout } from '../../../../api-contract/src';
import { AuthRepository } from '../../domain';
import {
  clearStoredSession,
  getRefreshTokenHeader,
  setStoredAuthToken,
  setStoredRefreshToken,
  setStoredUserInfo,
} from './authToken.native';

export class ApiAuthRepository implements AuthRepository {
  login: AuthRepository['login'] = async (authLoginForm) => {
    const { data, refreshToken, userInfo } = await authLogin({
      ...authLoginForm,
      includeRefreshToken: true,
    });
    await setStoredAuthToken(data);
    await setStoredUserInfo(userInfo);
    if (refreshToken) {
      await setStoredRefreshToken(refreshToken);
    }
  };
  logout: AuthRepository['logout'] = async () => {
    await authLogout(await getRefreshTokenHeader());
    await clearStoredSession();
  };
}
