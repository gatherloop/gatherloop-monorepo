import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RoleCreateHandler } from './RoleCreateHandler';
import {
  MockAuthRepository,
  MockProfileRepository,
  MockRoleRepository,
} from '../../../data/mock';
import {
  AuthLogoutUsecase,
  ProfileFindUsecase,
  RoleCreateUsecase,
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

const renderCreate = (roleRepository = new MockRoleRepository()) => {
  render(
    <RoleCreateHandler
      authLogoutUsecase={new AuthLogoutUsecase(new MockAuthRepository())}
      profileFindUsecase={new ProfileFindUsecase(new MockProfileRepository())}
      roleCreateUsecase={new RoleCreateUsecase(roleRepository)}
    />
  );
  return roleRepository;
};

const isChecked = (role: 'checkbox' | 'switch', name: string) =>
  screen.getByRole(role, { name }).getAttribute('aria-checked') === 'true';

describe('RoleCreateHandler', () => {
  it('starts without any access', () => {
    renderCreate();

    const controls = [
      ...screen.getAllByRole('switch'),
      ...screen.getAllByRole('checkbox'),
    ];
    expect(screen.getAllByRole('switch')).toHaveLength(20);
    expect(
      controls.every((item) => item.getAttribute('aria-checked') === 'false')
    ).toBe(true);
  });

  it('creates a role with a whole module except one action', async () => {
    const user = userEvent.setup();
    const roleRepository = renderCreate();

    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Stock');
    await user.click(screen.getByRole('switch', { name: 'Products' }));
    await user.click(screen.getByRole('checkbox', { name: 'Products: Create' }));
    expect(screen.getByText('3 of 4 allowed')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Submit' }));
    await settle();

    expect(roleRepository.roles[2]).toEqual(
      expect.objectContaining({
        name: 'Stock',
        permissions: ['product.view', 'product.update', 'product.delete'],
      })
    );
    expect(mockToastShow).toHaveBeenCalledWith('Create Role Success');
    expect(mockRouterPush).toHaveBeenCalledWith('/roles');
  });

  it('keeps view together with the other actions', async () => {
    const user = userEvent.setup();
    renderCreate();

    await user.click(screen.getByRole('checkbox', { name: 'Coupons: Delete' }));
    expect(isChecked('checkbox', 'Coupons: View')).toBe(true);
    expect(isChecked('switch', 'Coupons')).toBe(true);

    await user.click(screen.getByRole('checkbox', { name: 'Coupons: View' }));
    expect(isChecked('checkbox', 'Coupons: Delete')).toBe(false);
    expect(isChecked('switch', 'Coupons')).toBe(false);
  });

  it('requires a name', async () => {
    const user = userEvent.setup();
    const roleRepository = renderCreate();

    await user.type(screen.getByRole('textbox', { name: 'Name' }), '  ');
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    await settle();

    expect(
      screen.getByText('String must contain at least 1 character(s)')
    ).toBeTruthy();
    expect(roleRepository.roles).toHaveLength(2);
  });

  it('shows why the API rejected the role', async () => {
    const user = userEvent.setup();
    const roleRepository = renderCreate();
    roleRepository.setRejection('Role name already exists');

    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Cashier');
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    await settle();

    expect(screen.getByText('Role name already exists')).toBeTruthy();
    expect(mockRouterPush).not.toHaveBeenCalled();
  });
});
