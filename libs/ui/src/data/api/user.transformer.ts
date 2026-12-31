// eslint-disable-next-line @nx/enforce-module-boundaries
import { User as ApiUser } from '../../../../api-contract/src';
import { User } from '../../domain';

export function toUser(user: ApiUser): User {
  return {
    id: user.id,
    username: user.username,
    name: user.name,
    role: {
      id: user.role.id,
      name: user.role.name,
      isSuperAdmin: user.role.isSuperAdmin,
    },
    createdAt: user.createdAt,
  };
}
