import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RoleListHandler } from './RoleListHandler';
import {
  MockAuthRepository,
  MockProfileRepository,
  MockRoleRepository,
} from '../../../data/mock';
import {
  AuthLogoutUsecase,
  ProfileFindUsecase,
  RoleDeleteUsecase,
  RoleListUsecase,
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

const renderList = async (roleRepository = new MockRoleRepository()) => {
  render(
    <RoleListHandler
      authLogoutUsecase={new AuthLogoutUsecase(new MockAuthRepository())}
      profileFindUsecase={new ProfileFindUsecase(new MockProfileRepository())}
      roleListUsecase={new RoleListUsecase(roleRepository, { roles: [] })}
      roleDeleteUsecase={new RoleDeleteUsecase(roleRepository)}
    />
  );
  expect(screen.getByTestId('skeleton-list')).toBeTruthy();
  await settle();
};

describe('RoleListHandler', () => {
  it('shows each role with its access', async () => {
    await renderList();

    expect(screen.getByRole('heading', { name: 'Super Admin' })).toBeTruthy();
    expect(screen.getByText('Full access, cannot be changed')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Cashier' })).toBeTruthy();
    expect(screen.getByText('2 of 21 modules')).toBeTruthy();
  });

  it('offers no actions on the super admin role', async () => {
    const user = userEvent.setup();
    await renderList();

    expect(screen.getAllByRole('button', { name: 'Edit' })).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: 'Delete' })).toHaveLength(1);

    await user.click(screen.getByRole('heading', { name: 'Super Admin' }));
    expect(mockRouterPush).not.toHaveBeenCalled();
  });

  it('opens a custom role from its row and its menu', async () => {
    const user = userEvent.setup();
    await renderList();

    await user.click(screen.getByRole('heading', { name: 'Cashier' }));
    await user.click(screen.getByRole('button', { name: 'Edit' }));

    expect(mockRouterPush.mock.calls).toEqual([['/roles/2'], ['/roles/2']]);
  });

  it('deletes a role after confirmation', async () => {
    const user = userEvent.setup();
    await renderList();

    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await user.click(screen.getByRole('button', { name: 'Yes' }));
    await settle();

    expect(mockToastShow).toHaveBeenCalledWith('Delete Role Success');
    expect(screen.queryByRole('heading', { name: 'Cashier' })).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Delete Role ?' })).toBeNull();
  });

  it('says why a role cannot be deleted', async () => {
    const user = userEvent.setup();
    const roleRepository = new MockRoleRepository();
    roleRepository.setRejection('Role is still assigned to 2 user(s)');
    await renderList(roleRepository);

    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await user.click(screen.getByRole('button', { name: 'Yes' }));
    await settle();

    expect(mockToastShow).toHaveBeenCalledWith(
      'Role is still assigned to 2 user(s)'
    );
    expect(screen.getByRole('heading', { name: 'Cashier' })).toBeTruthy();
  });

  it('retries after a failed fetch', async () => {
    const user = userEvent.setup();
    const roleRepository = new MockRoleRepository();
    roleRepository.setShouldFail(true);
    await renderList(roleRepository);
    expect(
      screen.getByRole('heading', { name: 'Failed to Fetch Roles' })
    ).toBeTruthy();

    roleRepository.setShouldFail(false);
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    await settle();

    expect(screen.getByRole('heading', { name: 'Cashier' })).toBeTruthy();
  });
});
