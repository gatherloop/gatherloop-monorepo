import { z } from 'zod';
import {
  allPermissions,
  Permission,
  PermissionModule,
  permissionModules,
} from './Permission';

export type Role = {
  id: number;
  name: string;
  isSuperAdmin: boolean;
  permissions: Permission[];
  createdAt: string;
};

export type RoleForm = {
  name: string;
  permissions: Permission[];
};

export const roleFormSchema = z.object({
  name: z.string().trim().min(1).max(255),
  permissions: z.array(z.enum(allPermissions as [Permission, ...Permission[]])),
}) satisfies z.ZodType<RoleForm>;

const getModule = (permission: Permission): PermissionModule =>
  permissionModules.find(({ permissions }) =>
    (permissions as readonly Permission[]).includes(permission)
  ) as PermissionModule;

export const setModuleAccess = (
  granted: Permission[],
  module: PermissionModule,
  isAllowed: boolean
): Permission[] =>
  allPermissions.filter((permission) =>
    (module.permissions as readonly Permission[]).includes(permission)
      ? isAllowed
      : granted.includes(permission)
  );

export const setPermissionAccess = (
  granted: Permission[],
  permission: Permission,
  isAllowed: boolean
): Permission[] => {
  const module = getModule(permission);
  const viewPermission = module.permissions[0];

  if (!isAllowed && permission === viewPermission) {
    return setModuleAccess(granted, module, false);
  }

  return allPermissions.filter((candidate) =>
    candidate === permission
      ? isAllowed
      : granted.includes(candidate) ||
        (isAllowed && candidate === viewPermission)
  );
};
