import {
  RequestRejectedError,
  User,
  UserCreateForm,
  UserForm,
  UserPasswordForm,
} from '../../domain/entities';
import { UserRepository } from '../../domain/repositories/user';

const superAdminRole = { id: 1, name: 'Super Admin', isSuperAdmin: true };
const cashierRole = { id: 2, name: 'Cashier', isSuperAdmin: false };

const initialUsers: User[] = [
  {
    id: 1,
    username: 'admin',
    name: 'Admin User',
    role: superAdminRole,
    createdAt: '2024-03-20T00:00:00.000Z',
  },
  {
    id: 2,
    username: 'kasir',
    name: 'Kasir',
    role: cashierRole,
    createdAt: '2024-03-21T00:00:00.000Z',
  },
];

const getRole = (roleId: number) =>
  roleId === superAdminRole.id ? superAdminRole : cashierRole;

export class MockUserRepository implements UserRepository {
  users: User[] = [...initialUsers];
  passwords: Record<number, string> = {};

  private nextUserId = 3;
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

  async fetchUserList(): Promise<User[]> {
    if (this.shouldFail) throw new Error('Failed to fetch users');
    return [...this.users];
  }

  async fetchUserById(userId: number): Promise<User> {
    if (this.shouldFail) throw new Error('Failed to fetch user');
    const user = this.users.find(({ id }) => id === userId);
    if (!user) throw new Error('User not found');
    return { ...user };
  }

  async createUser(formValues: UserCreateForm): Promise<void> {
    this.failWhenAsked('Failed to create user');
    const id = this.nextUserId++;
    this.passwords[id] = formValues.password;
    this.users = [
      ...this.users,
      {
        id,
        name: formValues.name,
        username: formValues.username,
        role: getRole(formValues.roleId),
        createdAt: new Date().toISOString(),
      },
    ];
  }

  async updateUser(formValues: UserForm, userId: number): Promise<void> {
    this.failWhenAsked('Failed to update user');
    this.users = this.users.map((user) =>
      user.id === userId
        ? {
            ...user,
            name: formValues.name,
            username: formValues.username,
            role: getRole(formValues.roleId),
          }
        : user
    );
  }

  async resetUserPassword(
    { password }: UserPasswordForm,
    userId: number
  ): Promise<void> {
    this.failWhenAsked('Failed to reset password');
    this.passwords[userId] = password;
  }

  async deactivateUserById(userId: number): Promise<void> {
    this.failWhenAsked('Failed to deactivate user');
    this.users = this.users.filter(({ id }) => id !== userId);
  }

  reset() {
    this.users = [...initialUsers];
    this.passwords = {};
    this.nextUserId = 3;
    this.shouldFail = false;
    this.rejection = null;
  }
}
