import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UserListHandler } from './UserListHandler';
import {
  MockAuthRepository,
  MockProfileRepository,
  MockUserRepository,
} from '../../../data/mock';
import {
  AuthLogoutUsecase,
  ProfileFindUsecase,
  UserDeactivateUsecase,
  UserListUsecase,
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

const renderList = async (userRepository = new MockUserRepository()) => {
  render(
    <UserListHandler
      authLogoutUsecase={new AuthLogoutUsecase(new MockAuthRepository())}
      profileFindUsecase={new ProfileFindUsecase(new MockProfileRepository())}
      userListUsecase={new UserListUsecase(userRepository, { users: [] })}
      userDeactivateUsecase={new UserDeactivateUsecase(userRepository)}
    />
  );
  expect(screen.getByTestId('skeleton-list')).toBeTruthy();
  await settle();
};

describe('UserListHandler', () => {
  it('shows each user with username and role', async () => {
    await renderList();

    expect(screen.getByRole('heading', { name: 'Kasir' })).toBeTruthy();
    expect(screen.getByText('kasir')).toBeTruthy();
    expect(screen.getByText('Cashier')).toBeTruthy();
    expect(screen.getByText('Super Admin')).toBeTruthy();
  });

  it('opens a user from the row', async () => {
    const user = userEvent.setup();
    await renderList();

    await user.click(screen.getByRole('heading', { name: 'Kasir' }));

    expect(mockRouterPush).toHaveBeenCalledWith('/users/2');
  });

  it('does not offer to deactivate your own account', async () => {
    await renderList();

    expect(screen.getAllByRole('button', { name: 'Edit' })).toHaveLength(2);
    expect(screen.getAllByRole('button', { name: 'Deactivate' })).toHaveLength(
      1
    );
  });

  it('deactivates a user after a confirmation that names them', async () => {
    const user = userEvent.setup();
    await renderList();

    await user.click(screen.getByRole('button', { name: 'Deactivate' }));
    expect(
      screen.getByRole('heading', { name: 'Deactivate Kasir ?' })
    ).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Yes' }));
    await settle();

    expect(mockToastShow).toHaveBeenCalledWith('Deactivate User Success');
    expect(screen.queryByRole('heading', { name: 'Kasir' })).toBeNull();
  });

  it('says why a user cannot be deactivated', async () => {
    const user = userEvent.setup();
    const userRepository = new MockUserRepository();
    const reason = 'The last super admin cannot be demoted or deactivated';
    userRepository.setRejection(reason);
    await renderList(userRepository);

    await user.click(screen.getByRole('button', { name: 'Deactivate' }));
    await user.click(screen.getByRole('button', { name: 'Yes' }));
    await settle();

    expect(mockToastShow).toHaveBeenCalledWith(reason);
    expect(screen.getByRole('heading', { name: 'Kasir' })).toBeTruthy();
  });

  it('retries after a failed fetch', async () => {
    const user = userEvent.setup();
    const userRepository = new MockUserRepository();
    userRepository.setShouldFail(true);
    await renderList(userRepository);
    expect(
      screen.getByRole('heading', { name: 'Failed to Fetch Users' })
    ).toBeTruthy();

    userRepository.setShouldFail(false);
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    await settle();

    expect(screen.getByRole('heading', { name: 'Kasir' })).toBeTruthy();
  });
});
