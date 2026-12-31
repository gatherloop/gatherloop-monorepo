import React from 'react';
import { render, screen } from '@testing-library/react';
import { PageAccess } from './PageAccess';
import { Permission } from '../../domain';
import { UserInfoProvider } from '../../presentation/views/components/base/UserInfo';

const mockNoAccess = jest.fn();
jest.mock('./NoAccess', () => ({
  NoAccess: (props: unknown) => {
    mockNoAccess(props);
    return <p>no access</p>;
  },
}));

const renderPage = (permissions: Permission[], isHome = false) => {
  const Page = jest.fn(() => <p>page</p>);
  render(
    <UserInfoProvider
      userInfo={{
        id: 1,
        username: 'kasir',
        name: 'Kasir',
        role: { id: 2, name: 'Cashier', isSuperAdmin: false },
        permissions,
      }}
    >
      <PageAccess permission="dashboard.view" isHome={isHome}>
        <Page />
      </PageAccess>
    </UserInfoProvider>
  );
  return { Page };
};

describe('PageAccess', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders an allowed page', () => {
    renderPage(['dashboard.view']);
    expect(screen.getByText('page')).toBeTruthy();
  });

  it('never mounts a blocked page', () => {
    const { Page } = renderPage(['rental.view']);
    expect(screen.getByText('no access')).toBeTruthy();
    expect(Page).not.toHaveBeenCalled();
    expect(mockNoAccess).toHaveBeenCalledWith({ redirectTo: null });
  });

  it('sends a blocked home page to the first accessible page', () => {
    renderPage(['rental.view'], true);
    expect(mockNoAccess).toHaveBeenCalledWith({ redirectTo: '/rentals' });
  });
});
