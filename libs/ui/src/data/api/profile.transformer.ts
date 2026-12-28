// eslint-disable-next-line @nx/enforce-module-boundaries
import { Profile as ApiProfile } from '../../../../api-contract/src';
import { Profile, ProfileForm } from '../../domain';

export function toProfile(profile: ApiProfile): Profile {
  return {
    id: profile.id,
    username: profile.username,
    name: profile.name,
    createdAt: profile.createdAt,
  };
}

export function toApiProfile(form: ProfileForm) {
  return {
    username: form.username,
    name: form.name,
  };
}
