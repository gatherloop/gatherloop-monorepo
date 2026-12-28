import {
  ApiAuthRepository,
  ApiCouponRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  CouponCreateUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { CouponCreateHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export function CouponCreate() {
  const client = new QueryClient();
  const couponRepository = new ApiCouponRepository(client);
  const authRepository = new ApiAuthRepository();

  const couponCreateUsecase = new CouponCreateUsecase(couponRepository);
  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );

  return (
    <CouponCreateHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      couponCreateUsecase={couponCreateUsecase}
    />
  );
}
