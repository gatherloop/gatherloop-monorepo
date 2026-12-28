import { Profile, ProfileForm } from '../../domain/entities';
import { ProfileRepository } from '../../domain/repositories/profile';

const initialProfile: Profile = {
  id: 1,
  username: 'admin',
  name: 'Admin',
  createdAt: '2024-03-20T00:00:00.000Z',
};

export class MockProfileRepository implements ProfileRepository {
  profile: Profile = { ...initialProfile };

  private shouldFail = false;

  setShouldFail(value: boolean) {
    this.shouldFail = value;
  }

  async fetchProfile(): Promise<Profile> {
    if (this.shouldFail) throw new Error('Failed to fetch profile');
    return { ...this.profile };
  }

  async updateProfile(formValues: ProfileForm): Promise<void> {
    if (this.shouldFail) throw new Error('Failed to update profile');
    this.profile = { ...this.profile, ...formValues };
  }

  reset() {
    this.profile = { ...initialProfile };
    this.shouldFail = false;
  }
}
