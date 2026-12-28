import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Sidebar } from './Sidebar';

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

describe('Sidebar', () => {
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
