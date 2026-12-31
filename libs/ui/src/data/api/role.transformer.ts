// eslint-disable-next-line @nx/enforce-module-boundaries
import { Role as ApiRole, RoleRequest } from '../../../../api-contract/src';
import { Role, RoleForm } from '../../domain';

export function toRole(role: ApiRole): Role {
  return {
    id: role.id,
    name: role.name,
    isSuperAdmin: role.isSuperAdmin,
    permissions: role.permissions,
    createdAt: role.createdAt,
  };
}

export function toApiRole(form: RoleForm): RoleRequest {
  return {
    name: form.name,
    permissions: form.permissions,
  };
}
