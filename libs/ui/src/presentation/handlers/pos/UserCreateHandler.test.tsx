import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UserCreateHandler } from './UserCreateHandler';
import {
  MockAuthRepository,
  MockProfileRepository,
  MockRoleRepository,
  MockUserRepository,
} from '../../../data/mock';
import {
  AuthLogoutUsecase,
  ProfileFindUsecase,
  UserCreateUsecase,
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

const renderCreate = async () => {
  const userRepository = new MockUserRepository();
  render(
    <UserCreateHandler
      authLogoutUsecase={new AuthLogoutUsecase(new MockAuthRepository())}
      profileFindUsecase={new ProfileFindUsecase(new MockProfileRepository())}
      userCreateUsecase={
        new UserCreateUsecase(userRepository, new MockRoleRepository(), {
          roles: [],
        })
      }
    />
  );
  await settle();
  return userRepository;
};

const fillForm = async (password: string) => {
  const user = userEvent.setup();
  await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Budi');
  await user.type(screen.getByRole('textbox', { name: 'Username' }), 'budi');
  await user.type(screen.getByLabelText('Password'), password);
  return user;
};

describe('UserCreateHandler', () => {
  it('creates a user with the chosen role', async () => {
    const userRepository = await renderCreate();

    const user = await fillForm('password');
    await user.click(screen.getByRole('option', { name: 'Cashier' }));
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    await settle();

    expect(userRepository.users[2]).toEqual(
      expect.objectContaining({
        name: 'Budi',
        username: 'budi',
        role: expect.objectContaining({ name: 'Cashier' }),
      })
    );
    expect(mockToastShow).toHaveBeenCalledWith('Create User Success');
    expect(mockRouterPush).toHaveBeenCalledWith('/users');
  });

  it('requires a role and a password of 8 characters', async () => {
    const userRepository = await renderCreate();

    const user = await fillForm('short');
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    await settle();

    expect(screen.getByText('Choose a role')).toBeTruthy();
    expect(
      screen.getByText('String must contain at least 8 character(s)')
    ).toBeTruthy();
    expect(userRepository.users).toHaveLength(2);
  });

  it('shows why the API rejected the user', async () => {
    const userRepository = await renderCreate();
    userRepository.setRejection('Username already taken');

    const user = await fillForm('password');
    await user.click(screen.getByRole('option', { name: 'Cashier' }));
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    await settle();

    expect(screen.getByText('Username already taken')).toBeTruthy();
    expect(mockRouterPush).not.toHaveBeenCalled();
  });
});
