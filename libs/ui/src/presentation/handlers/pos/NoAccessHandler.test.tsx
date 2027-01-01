import React from 'react';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NoAccessHandler } from './NoAccessHandler';
import { MockAuthRepository, MockProfileRepository } from '../../../data/mock';
import { AuthLogoutUsecase, ProfileFindUsecase } from '../../../domain';
import { flushPromises } from '../../../utils/testUtils';

const mockRouterPush = jest.fn();
jest.mock('solito/router', () => ({
  useRouter: () => ({
    push: mockRouterPush,
    replace: jest.fn(),
    back: jest.fn(),
  }),
}));

jest.mock('@tamagui/toast', () => ({
  useToastController: () => ({ show: jest.fn() }),
}));

const renderHandler = async (redirectTo?: string) => {
  render(
    <NoAccessHandler
      authLogoutUsecase={new AuthLogoutUsecase(new MockAuthRepository())}
      profileFindUsecase={new ProfileFindUsecase(new MockProfileRepository())}
      redirectTo={redirectTo}
    />
  );
  await act(async () => {
    await flushPromises();
  });
};

describe('NoAccessHandler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('explains that the page is blocked and stays there', async () => {
    await renderHandler();

    expect(
      screen.getByRole('heading', { name: /don't have access to this page/ })
    ).toBeTruthy();
    expect(mockRouterPush).not.toHaveBeenCalled();
  });

  it('moves on to an accessible page when there is one', async () => {
    await renderHandler('/rentals');

    expect(mockRouterPush).toHaveBeenCalledTimes(1);
    expect(mockRouterPush).toHaveBeenCalledWith('/rentals');
  });

  it('still allows logging out', async () => {
    const user = userEvent.setup();
    await renderHandler();

    await user.click(screen.getByRole('button', { name: 'Logout' }));
    await act(async () => {
      await flushPromises();
    });

    expect(mockRouterPush).toHaveBeenCalledWith('/auth/login');
  });
});
