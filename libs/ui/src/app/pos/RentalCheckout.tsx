import {
  ApiAuthRepository,
  ApiRentalRepository,
  UrlRentalListQueryRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  RentalCheckoutUsecase,
  RentalListParams,
  RentalListUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { RentalCheckoutHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export type RentalCheckoutProps = {
  rentalListParams: RentalListParams;
};

export function RentalCheckout({
  rentalListParams,
}: RentalCheckoutProps) {
  const client = new QueryClient();
  const rentalRepository = new ApiRentalRepository(client);
  const authRepository = new ApiAuthRepository();
  const rentalListQueryRepository = new UrlRentalListQueryRepository();

  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );
  const rentalCheckoutUsecase = new RentalCheckoutUsecase(rentalRepository);
  const rentalListUsecase = new RentalListUsecase(
    rentalRepository,
    rentalListQueryRepository,
    rentalListParams
  );

  return (
    <RentalCheckoutHandler
      rentalCheckoutUsecase={rentalCheckoutUsecase}
      rentalListUsecase={rentalListUsecase}
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
    />
  );
}
