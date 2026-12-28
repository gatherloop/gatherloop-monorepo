import {
  ApiAuthRepository,
  ApiAvailabilityRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  AvailabilityListUsecase,
  AvailabilityListParams,
  AvailabilityMovementListUsecase,
  AvailabilityUpdateUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { AvailabilityHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export type AvailabilityProps = {
  availabilityListParams: AvailabilityListParams;
};

export function Availability({ availabilityListParams }: AvailabilityProps) {
  const client = new QueryClient();
  const availabilityRepository = new ApiAvailabilityRepository(client);
  const authRepository = new ApiAuthRepository();

  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );
  const availabilityListUsecase = new AvailabilityListUsecase(
    availabilityRepository,
    availabilityListParams
  );
  const availabilityUpdateUsecase = new AvailabilityUpdateUsecase(
    availabilityRepository
  );
  const availabilityMovementListUsecase = new AvailabilityMovementListUsecase(
    availabilityRepository
  );

  return (
    <AvailabilityHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      availabilityListUsecase={availabilityListUsecase}
      availabilityUpdateUsecase={availabilityUpdateUsecase}
      availabilityMovementListUsecase={availabilityMovementListUsecase}
    />
  );
}
