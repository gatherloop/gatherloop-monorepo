import { Role, RoleForm } from '../entities';

export interface RoleRepository {
  fetchRoleList: () => Promise<Role[]>;

  fetchRoleById: (roleId: number) => Promise<Role>;

  createRole: (formValues: RoleForm) => Promise<void>;

  updateRole: (formValues: RoleForm, roleId: number) => Promise<void>;

  deleteRoleById: (roleId: number) => Promise<void>;
}
