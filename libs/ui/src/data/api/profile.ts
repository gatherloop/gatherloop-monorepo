import { QueryClient } from '@tanstack/react-query';
// eslint-disable-next-line @nx/enforce-module-boundaries
import {
  profileFind,
  profileFindQueryKey,
  profileUpdate,
} from '../../../../api-contract/src';
import { ProfileRepository } from '../../domain';
import { RequestConfig } from '@kubb/swagger-client/client';
import { toApiProfile, toProfile } from './profile.transformer';

export class ApiProfileRepository implements ProfileRepository {
  client: QueryClient;

  constructor(client: QueryClient) {
    this.client = client;
  }

  fetchProfile = (options?: Partial<RequestConfig>) => {
    return this.client
      .fetchQuery({
        queryKey: profileFindQueryKey(),
        queryFn: () => profileFind(options),
      })
      .then(({ data }) => toProfile(data));
  };

  updateProfile: ProfileRepository['updateProfile'] = (formValues) => {
    return profileUpdate(toApiProfile(formValues)).then();
  };
}
