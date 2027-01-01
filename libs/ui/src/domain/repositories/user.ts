import { User, UserCreateForm, UserForm, UserPasswordForm } from '../entities';

export interface UserRepository {
  fetchUserList: () => Promise<User[]>;

  fetchUserById: (userId: number) => Promise<User>;

  createUser: (formValues: UserCreateForm) => Promise<void>;

  updateUser: (formValues: UserForm, userId: number) => Promise<void>;

  resetUserPassword: (
    formValues: UserPasswordForm,
    userId: number
  ) => Promise<void>;

  deactivateUserById: (userId: number) => Promise<void>;
}
