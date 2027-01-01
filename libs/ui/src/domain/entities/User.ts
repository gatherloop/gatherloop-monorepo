import { z } from 'zod';
import { Role } from './Role';

export type User = {
  id: number;
  username: string;
  name: string;
  role: Pick<Role, 'id' | 'name' | 'isSuperAdmin'>;
  createdAt: string;
};

export type UserForm = {
  name: string;
  username: string;
  roleId: number;
};

export type UserPasswordForm = {
  password: string;
};

export type UserCreateForm = UserForm & UserPasswordForm;

export const userFormSchema = z.object({
  name: z.string().trim().min(1).max(255),
  username: z.string().trim().min(1).max(255),
  roleId: z.number().min(1, 'Choose a role'),
}) satisfies z.ZodType<UserForm>;

export const userPasswordFormSchema = z.object({
  password: z.string().min(8).max(72),
}) satisfies z.ZodType<UserPasswordForm>;

export const userCreateFormSchema = userFormSchema.merge(
  userPasswordFormSchema
) satisfies z.ZodType<UserCreateForm>;
