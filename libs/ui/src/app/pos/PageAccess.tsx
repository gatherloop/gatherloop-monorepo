import { ReactNode } from 'react';
import { canAccess, Permission } from '../../domain';
import { useUserInfo } from '../../presentation';
import { getLandingPath } from '../../presentation/views/components/base/Sidebar/Sidebar.items';
import { NoAccess } from './NoAccess';

export type PageAccessProps = {
  permission: Permission;
  isHome?: boolean;
  children: ReactNode;
};

export function PageAccess({ permission, isHome, children }: PageAccessProps) {
  const userInfo = useUserInfo();

  if (canAccess(userInfo, permission)) return children;

  return <NoAccess redirectTo={isHome ? getLandingPath(userInfo) : null} />;
}
