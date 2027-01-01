import { QueryClient } from '@tanstack/react-query';
import {
  ApiAuthRepository,
  ApiOperationalHoursRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  OperationalHoursUpdateParams,
  OperationalHoursUpdateUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { OperationalHoursHandler } from '../../presentation';

export type OperationalHoursProps = {
  operationalHoursUpdateParams: OperationalHoursUpdateParams;
};

export function OperationalHours({
  operationalHoursUpdateParams,
}: OperationalHoursProps) {
  const client = new QueryClient();
  const authRepository = new ApiAuthRepository();
  const profileRepository = new ApiProfileRepository(client);
  const operationalHoursRepository = new ApiOperationalHoursRepository(client);

  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(profileRepository);
  const operationalHoursUpdateUsecase = new OperationalHoursUpdateUsecase(
    operationalHoursRepository,
    operationalHoursUpdateParams
  );

  return (
    <OperationalHoursHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      operationalHoursUpdateUsecase={operationalHoursUpdateUsecase}
    />
  );
}
