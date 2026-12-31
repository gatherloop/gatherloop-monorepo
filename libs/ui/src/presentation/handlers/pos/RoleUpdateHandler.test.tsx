import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RoleUpdateHandler } from './RoleUpdateHandler';
import {
  MockAuthRepository,
  MockProfileRepository,
  MockRoleRepository,
} from '../../../data/mock';
import {
  AuthLogoutUsecase,
  ProfileFindUsecase,
  RoleUpdateUsecase,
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

const renderUpdate = async (
  roleId: number,
  roleRepository = new MockRoleRepository()
) => {
  render(
    <RoleUpdateHandler
      authLogoutUsecase={new AuthLogoutUsecase(new MockAuthRepository())}
      profileFindUsecase={new ProfileFindUsecase(new MockProfileRepository())}
      roleUpdateUsecase={
        new RoleUpdateUsecase(roleRepository, { roleId, role: null })
      }
    />
  );
  expect(screen.getByText('Fetching Role...')).toBeTruthy();
  await settle();
  return roleRepository;
};

describe('RoleUpdateHandler', () => {
  it('shows the current access and saves the change', async () => {
    const user = userEvent.setup();
    const roleRepository = await renderUpdate(2);

    expect(screen.getByDisplayValue('Cashier')).toBeTruthy();
    expect(screen.getByText('2 of 9 allowed')).toBeTruthy();

    await user.click(screen.getByRole('switch', { name: 'Rentals' }));
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    await settle();

    expect(roleRepository.roles[1].permissions).toEqual([
      'transaction.view',
      'transaction.create',
    ]);
    expect(mockRouterPush).toHaveBeenCalledWith('/roles');
  });

  it('shows the super admin role as locked', async () => {
    await renderUpdate(1);

    expect(
      screen.getByRole('heading', { name: 'This Role is Locked' })
    ).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Submit' })).toBeNull();
  });

  it('shows why the API rejected the change', async () => {
    const user = userEvent.setup();
    const roleRepository = await renderUpdate(2);
    roleRepository.setRejection('Role name already exists');

    await user.click(screen.getByRole('button', { name: 'Submit' }));
    await settle();

    expect(screen.getByText('Role name already exists')).toBeTruthy();
    expect(mockToastShow).toHaveBeenCalledWith('Update Role Error');
  });

  it('shows an error when the role cannot be fetched', async () => {
    const roleRepository = new MockRoleRepository();
    roleRepository.setShouldFail(true);
    await renderUpdate(2, roleRepository);

    expect(
      screen.getByRole('heading', { name: 'Failed to Fetch Role' })
    ).toBeTruthy();
  });
});
