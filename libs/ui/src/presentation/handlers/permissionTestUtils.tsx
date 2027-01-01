import { ReactElement } from 'react';
import { render, screen } from '@testing-library/react';
import { Permission } from '../../domain';
import { UserInfoProvider } from '../views/components/base/UserInfo';

export const renderWithPermissions = (
  element: ReactElement,
  permissions: Permission[]
) =>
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
      {element}
    </UserInfoProvider>
  );

const ACTION_PATH = /\/(create|checkin|checkout)$/;

export const getShownActions = (buttonNames: string[]): string[] => [
  ...screen
    .queryAllByRole('link')
    .map((link) => link.getAttribute('href') ?? '')
    .filter((href) => ACTION_PATH.test(href)),
  ...buttonNames.filter(
    (name) => screen.queryAllByRole('button', { name }).length > 0
  ),
];
