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

describe('Sidebar', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows the account menu trigger', () => {
    render(<Sidebar onLogoutPress={jest.fn()} />);
    expect(screen.getByRole('button', { name: 'Account menu' })).toBeTruthy();
  });

  it('navigates to the profile page when Profile is pressed', async () => {
    const user = userEvent.setup();
    render(<Sidebar onLogoutPress={jest.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Account menu' }));
    await user.click(screen.getByRole('button', { name: 'Profile' }));

    expect(mockRouterPush).toHaveBeenCalledWith('/profile');
  });

  it('calls onLogoutPress when Logout is pressed', async () => {
    const user = userEvent.setup();
    const onLogoutPress = jest.fn();
    render(<Sidebar onLogoutPress={onLogoutPress} />);

    await user.click(screen.getByRole('button', { name: 'Account menu' }));
    await user.click(screen.getByRole('button', { name: 'Logout' }));

    expect(onLogoutPress).toHaveBeenCalled();
    expect(mockRouterPush).not.toHaveBeenCalled();
  });
});
