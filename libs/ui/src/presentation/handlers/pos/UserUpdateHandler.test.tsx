import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UserUpdateHandler } from './UserUpdateHandler';
import {
  MockAuthRepository,
  MockProfileRepository,
  MockRoleRepository,
  MockUserRepository,
} from '../../../data/mock';
import {
  AuthLogoutUsecase,
  ProfileFindUsecase,
  UserPasswordResetUsecase,
  UserUpdateUsecase,
} from '../../../domain';
import { flushPromises } from '../../../utils/testUtils';

const mockRouterPush = jest.fn();
jest.mock('solito/router', () => ({
  useRouter: () => ({
    push: mockRouterPush,
    replace: jest.fn(),
    back: jest.fn(),
  }),
}));

const mockToastShow = jest.fn();
jest.mock('@tamagui/toast', () => ({
  useToastController: () => ({ show: mockToastShow }),
}));

const settle = () =>
  act(async () => {
    await flushPromises();
  });

beforeEach(() => jest.clearAllMocks());

const renderUpdate = async (userRepository = new MockUserRepository()) => {
  render(
    <UserUpdateHandler
      authLogoutUsecase={new AuthLogoutUsecase(new MockAuthRepository())}
      profileFindUsecase={new ProfileFindUsecase(new MockProfileRepository())}
      userUpdateUsecase={
        new UserUpdateUsecase(userRepository, new MockRoleRepository(), {
          userId: 2,
          user: null,
          roles: [],
        })
      }
      userPasswordResetUsecase={
        new UserPasswordResetUsecase(userRepository, { userId: 2 })
      }
    />
  );
  expect(screen.getByText('Fetching User...')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Reset Password' })).toBeNull();
  await settle();
  return userRepository;
};

describe('UserUpdateHandler', () => {
  it('moves the user to another role without touching the password', async () => {
    const user = userEvent.setup();
    const userRepository = await renderUpdate();
    expect(screen.getByDisplayValue('kasir')).toBeTruthy();

    await user.click(screen.getByRole('option', { name: 'Super Admin' }));
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    await settle();

    expect(userRepository.users[1].role.name).toBe('Super Admin');
    expect(userRepository.passwords).toEqual({});
    expect(mockToastShow).toHaveBeenCalledWith('Update User Success');
    expect(mockRouterPush).toHaveBeenCalledWith('/users');
  });

  it('resets only the password', async () => {
    const user = userEvent.setup();
    const userRepository = await renderUpdate();

    await user.type(screen.getByLabelText('New Password'), 'new password');
    await user.click(screen.getByRole('button', { name: 'Reset Password' }));
    await settle();

    expect(userRepository.passwords).toEqual({ 2: 'new password' });
    expect(mockToastShow).toHaveBeenCalledWith('Reset Password Success');
    expect(mockToastShow).toHaveBeenCalledTimes(1);
  });

  it('rejects a short password before calling the API', async () => {
    const user = userEvent.setup();
    const userRepository = await renderUpdate();

    await user.type(screen.getByLabelText('New Password'), 'short');
    await user.click(screen.getByRole('button', { name: 'Reset Password' }));
    await settle();

    expect(
      screen.getByText('String must contain at least 8 character(s)')
    ).toBeTruthy();
    expect(userRepository.passwords).toEqual({});
  });

  it('shows why the API rejected the change', async () => {
    const user = userEvent.setup();
    const userRepository = await renderUpdate();
    const reason = 'The last super admin cannot be demoted or deactivated';
    userRepository.setRejection(reason);

    await user.click(screen.getByRole('button', { name: 'Submit' }));
    await settle();

    expect(screen.getByText(reason)).toBeTruthy();
    expect(mockRouterPush).not.toHaveBeenCalled();
  });

  it('shows an error when the user cannot be fetched', async () => {
    const userRepository = new MockUserRepository();
    userRepository.setShouldFail(true);
    await renderUpdate(userRepository);

    expect(
      screen.getByRole('heading', { name: 'Failed to Fetch User' })
    ).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Reset Password' })).toBeNull();
  });
});
