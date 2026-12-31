import { z } from 'zod';
import { allPermissions, Permission } from './Permission';

export const userInfoSchema = z.object({
  id: z.number(),
  username: z.string(),
  name: z.string(),
  role: z.object({
    id: z.number(),
    name: z.string(),
    isSuperAdmin: z.boolean(),
  }),
  permissions: z
    .array(z.string())
    .transform((permissions) =>
      allPermissions.filter((permission) => permissions.includes(permission))
    ),
});

export type UserInfo = z.output<typeof userInfoSchema>;

export const parseUserInfo = (json: string): UserInfo | null => {
  try {
    return userInfoSchema.parse(JSON.parse(json));
  } catch {
    return null;
  }
};

export const canAccess = (
  userInfo: UserInfo | null,
  permission: Permission
): boolean =>
  userInfo === null ||
  userInfo.role.isSuperAdmin ||
  userInfo.permissions.includes(permission);
