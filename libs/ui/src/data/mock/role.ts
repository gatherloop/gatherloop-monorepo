import {
  RequestRejectedError,
  Role,
  RoleForm,
} from '../../domain/entities';
import { RoleRepository } from '../../domain/repositories/role';

const initialRoles: Role[] = [
  {
    id: 1,
    name: 'Super Admin',
    isSuperAdmin: true,
    permissions: [],
    createdAt: '2024-03-20T00:00:00.000Z',
  },
  {
    id: 2,
    name: 'Cashier',
    isSuperAdmin: false,
    permissions: ['transaction.view', 'transaction.create', 'rental.view'],
    createdAt: '2024-03-21T00:00:00.000Z',
  },
];

export class MockRoleRepository implements RoleRepository {
  roles: Role[] = [...initialRoles];

  private nextRoleId = 3;
  private shouldFail = false;
  private rejection: string | null = null;

  setShouldFail(value: boolean) {
    this.shouldFail = value;
  }

  setRejection(message: string | null) {
    this.rejection = message;
  }

  private failWhenAsked(message: string) {
    if (this.shouldFail) throw new Error(message);
    if (this.rejection) throw new RequestRejectedError(this.rejection);
  }

  async fetchRoleList(): Promise<Role[]> {
    if (this.shouldFail) throw new Error('Failed to fetch roles');
    return [...this.roles];
  }

  async fetchRoleById(roleId: number): Promise<Role> {
    if (this.shouldFail) throw new Error('Failed to fetch role');
    const role = this.roles.find(({ id }) => id === roleId);
    if (!role) throw new Error('Role not found');
    return { ...role };
  }

  async createRole(formValues: RoleForm): Promise<void> {
    this.failWhenAsked('Failed to create role');
    this.roles = [
      ...this.roles,
      {
        ...formValues,
        id: this.nextRoleId++,
        isSuperAdmin: false,
        createdAt: new Date().toISOString(),
      },
    ];
  }

  async updateRole(formValues: RoleForm, roleId: number): Promise<void> {
    this.failWhenAsked('Failed to update role');
    this.roles = this.roles.map((role) =>
      role.id === roleId ? { ...role, ...formValues } : role
    );
  }

  async deleteRoleById(roleId: number): Promise<void> {
    this.failWhenAsked('Failed to delete role');
    this.roles = this.roles.filter(({ id }) => id !== roleId);
  }

  reset() {
    this.roles = [...initialRoles];
    this.nextRoleId = 3;
    this.shouldFail = false;
    this.rejection = null;
  }
}
