import { canAccess, Permission } from '../../../domain';
import { useUserInfo } from '../../views/components/base/UserInfo';

export const usePermission = () => {
  const userInfo = useUserInfo();
  return (permission: Permission) => canAccess(userInfo, permission);
};
