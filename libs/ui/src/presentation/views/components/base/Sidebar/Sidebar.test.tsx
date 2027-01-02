import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Sidebar } from './Sidebar';
import { getAccessibleItems, getLandingPath } from './Sidebar.items';
import { UserInfoProvider } from '../UserInfo';
import { allPermissions, Permission, UserInfo } from '../../../../../domain';

const mockRouterPush = jest.fn();
jest.mock('solito/router', () => ({
  useRouter: () => ({
    push: mockRouterPush,
    replace: jest.fn(),
    back: jest.fn(),
  }),
}));

const profile = {
  id: 1,
  username: 'admin',
  name: 'Admin User',
  createdAt: '2024-03-20T00:00:00.000Z',
};

const createUserInfo = (
  permissions: Permission[],
  isSuperAdmin = false
): UserInfo => ({
  id: 1,
  username: 'kasir',
  name: 'Kasir',
  role: { id: 2, name: 'Cashier', isSuperAdmin },
  permissions,
});

describe('menu items', () => {
  const cashier = createUserInfo(['rental.view', 'product.view']);

  it('keeps only accessible pages and drops empty groups', () => {
    expect(
      getAccessibleItems(cashier).map(({ title, subItems }) => [
        title,
        subItems?.map((subItem) => subItem.title),
      ])
    ).toEqual([
      ['Sales', ['Rentals']],
      ['Inventory', ['Products']],
    ]);
  });

  it('shows everything to a super admin and when the user is unknown', () => {
    expect(getAccessibleItems(createUserInfo([], true))).toHaveLength(7);
    expect(getAccessibleItems(null)).toHaveLength(7);
  });

  it('shows Users and Roles only to a super admin', () => {
    const getSettings = (userInfo: UserInfo) =>
      getAccessibleItems(userInfo)
        .find(({ title }) => title === 'Settings')
        ?.subItems?.map(({ title }) => title);

    expect(getSettings(createUserInfo([], true))).toEqual([
      'Operational Hours',
      'Users',
      'Roles',
    ]);
    expect(getSettings(createUserInfo([...allPermissions]))).toEqual([
      'Operational Hours',
    ]);
    expect(getSettings(createUserInfo(['product.view']))).toBeUndefined();
  });

  it('shows only Board Games to a role that manages game categories', () => {
    const gameMaster = createUserInfo([
      'game.view',
      'game_category.view',
    ]);

    expect(
      getAccessibleItems(gameMaster).map(({ title, subItems }) => [
        title,
        subItems?.map((subItem) => subItem.title),
      ])
    ).toEqual([['Board Games', ['Games', 'Game Categories']]]);
    expect(getLandingPath(gameMaster)).toBe('/games');
  });

  it('lands on the first accessible page', () => {
    expect(getLandingPath(createUserInfo([], true))).toBe('/');
    expect(getLandingPath(cashier)).toBe('/rentals');
    expect(getLandingPath(createUserInfo([]))).toBeNull();
  });
});

describe('Sidebar', () => {
  it('hides the modules the role cannot view', () => {
    render(
      <UserInfoProvider userInfo={createUserInfo(['product.view'])}>
        <Sidebar onLogoutPress={jest.fn()} currentProfile={profile} />
      </UserInfoProvider>
    );

    expect(screen.getByText('Products')).toBeTruthy();
    expect(screen.queryByText('Categories')).toBeNull();
    expect(screen.queryByText('Dashboard')).toBeNull();
    expect(screen.queryByText('Finance')).toBeNull();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows the account menu trigger', () => {
    render(<Sidebar onLogoutPress={jest.fn()} currentProfile={profile} />);
    expect(screen.getByRole('button', { name: 'Account menu' })).toBeTruthy();
  });

  it('shows the logged in name and username in the account menu', async () => {
    const user = userEvent.setup();
    render(<Sidebar onLogoutPress={jest.fn()} currentProfile={profile} />);

    await user.click(screen.getByRole('button', { name: 'Account menu' }));

    expect(screen.getByText('Admin User')).toBeTruthy();
    expect(screen.getByText('admin')).toBeTruthy();
  });

  it('omits the account details while the profile is not loaded', () => {
    render(<Sidebar onLogoutPress={jest.fn()} currentProfile={null} />);

    expect(screen.queryByText('Admin User')).toBeNull();
    expect(screen.getByRole('button', { name: 'Profile' })).toBeTruthy();
  });

  it('navigates to the profile page when Profile is pressed', async () => {
    const user = userEvent.setup();
    render(<Sidebar onLogoutPress={jest.fn()} currentProfile={profile} />);

    await user.click(screen.getByRole('button', { name: 'Account menu' }));
    await user.click(screen.getByRole('button', { name: 'Profile' }));

    expect(mockRouterPush).toHaveBeenCalledWith('/profile');
  });

  it('calls onLogoutPress when Logout is pressed', async () => {
    const user = userEvent.setup();
    const onLogoutPress = jest.fn();
    render(<Sidebar onLogoutPress={onLogoutPress} currentProfile={profile} />);

    await user.click(screen.getByRole('button', { name: 'Account menu' }));
    await user.click(screen.getByRole('button', { name: 'Logout' }));

    expect(onLogoutPress).toHaveBeenCalled();
    expect(mockRouterPush).not.toHaveBeenCalled();
  });
});
