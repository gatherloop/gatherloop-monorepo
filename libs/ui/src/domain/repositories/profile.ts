import { Profile, ProfileForm } from '../entities';

export interface ProfileRepository {
  fetchProfile: () => Promise<Profile>;

  updateProfile: (formValues: ProfileForm) => Promise<void>;
}
