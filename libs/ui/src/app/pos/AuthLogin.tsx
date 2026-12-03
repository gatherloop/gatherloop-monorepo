import { ApiAuthRepository } from '../../data';
import { AuthLoginUsecase } from '../../domain';
import { AuthLoginHandler } from '../../presentation';

export type AuthLoginProps = {
  redirectTo?: string;
};

export function AuthLogin(props: AuthLoginProps) {
  const authRepository = new ApiAuthRepository();
  const authLoginUsecase = new AuthLoginUsecase(authRepository);
  return (
    <AuthLoginHandler
      authLoginUsecase={authLoginUsecase}
      redirectTo={props.redirectTo}
    />
  );
}
