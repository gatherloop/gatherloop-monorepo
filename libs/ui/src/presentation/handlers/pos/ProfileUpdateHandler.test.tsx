import React from 'react';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProfileUpdateHandler } from './ProfileUpdateHandler';
import { MockAuthRepository, MockProfileRepository } from '../../../data/mock';
import { AuthLogoutUsecase, ProfileUpdateUsecase } from '../../../domain';
import { flushPromises } from '../../../utils/testUtils';

jest.mock('solito/router', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
}));

const mockToastShow = jest.fn();
jest.mock('@tamagui/toast', () => ({
  useToastController: () => ({ show: mockToastShow }),
}));

const renderHandler = (
  options: { preloaded?: boolean; shouldFail?: boolean } = {}
) => {
  const profileRepository = new MockProfileRepository();
  const profile = options.preloaded ? profileRepository.profile : null;
  if (options.shouldFail) profileRepository.setShouldFail(true);

  render(
    <ProfileUpdateHandler
      authLogoutUsecase={new AuthLogoutUsecase(new MockAuthRepository())}
      profileUpdateUsecase={
        new ProfileUpdateUsecase(profileRepository, { profile })
      }
    />
  );

  return { profileRepository };
};

const flush = () =>
  act(async () => {
    await flushPromises();
  });

describe('ProfileUpdateHandler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows the loading state while fetching the profile', async () => {
    renderHandler();
    expect(screen.getByText('Fetching Profile...')).toBeTruthy();
    await flush();
  });

  it('shows the fetched username and name', async () => {
    renderHandler();
    await flush();

    expect(screen.getByRole('textbox', { name: 'Username' })).toHaveProperty(
      'value',
      'admin'
    );
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveProperty(
      'value',
      'Admin'
    );
  });

  it('shows the error state and recovers on retry', async () => {
    const user = userEvent.setup();
    const { profileRepository } = renderHandler({ shouldFail: true });
    await flush();

    expect(
      screen.getByRole('heading', { name: 'Failed to Fetch Profile' })
    ).toBeTruthy();

    profileRepository.setShouldFail(false);
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    await flush();

    expect(screen.getByRole('button', { name: 'Save' })).toBeTruthy();
  });

  it('saves the edited profile and shows a success toast', async () => {
    const user = userEvent.setup();
    const { profileRepository } = renderHandler({ preloaded: true });

    const usernameInput = screen.getByRole('textbox', { name: 'Username' });
    await user.clear(usernameInput);
    await user.type(usernameInput, 'newadmin');
    const nameInput = screen.getByRole('textbox', { name: 'Name' });
    await user.clear(nameInput);
    await user.type(nameInput, 'New Admin');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await flush();

    expect(profileRepository.profile.username).toBe('newadmin');
    expect(profileRepository.profile.name).toBe('New Admin');
    expect(mockToastShow).toHaveBeenCalledWith('Update Profile Success');
    expect(screen.getByText('New Admin')).toBeTruthy();
    expect(screen.getByText('newadmin')).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Save' }).hasAttribute('disabled')
    ).toBe(false);
  });

  it('shows an error toast and server error when saving fails', async () => {
    const user = userEvent.setup();
    const { profileRepository } = renderHandler({ preloaded: true });
    profileRepository.setShouldFail(true);

    await user.click(screen.getByRole('button', { name: 'Save' }));
    await flush();

    expect(mockToastShow).toHaveBeenCalledWith('Update Profile Error');
    expect(
      screen.getByText('Failed to save. The username may already be taken.')
    ).toBeTruthy();
  });

  it('does not save when a field is empty', async () => {
    const user = userEvent.setup();
    const { profileRepository } = renderHandler({ preloaded: true });

    await user.clear(screen.getByRole('textbox', { name: 'Name' }));
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await flush();

    expect(profileRepository.profile.name).toBe('Admin');
    expect(mockToastShow).not.toHaveBeenCalled();
  });
});
