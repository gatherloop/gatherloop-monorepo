import { QueryClient } from '@tanstack/react-query';
// eslint-disable-next-line @nx/enforce-module-boundaries
import {
  userCreate,
  userDeleteById,
  userFindById,
  userFindByIdQueryKey,
  userList,
  userListQueryKey,
  userUpdateById,
  userUpdatePasswordById,
} from '../../../../api-contract/src';
import { User, UserRepository } from '../../domain';
import { RequestConfig } from '@kubb/swagger-client/client';
import { throwRejection } from './requestRejectedError';
import { toUser } from './user.transformer';

export class ApiUserRepository implements UserRepository {
  client: QueryClient;

  constructor(client: QueryClient) {
    this.client = client;
  }

  fetchUserList = (options?: Partial<RequestConfig>): Promise<User[]> => {
    return this.client
      .fetchQuery({
        queryKey: userListQueryKey(),
        queryFn: () => userList(options),
      })
      .then(({ data }) => data.map(toUser));
  };

  fetchUserById = (
    userId: number,
    options?: Partial<RequestConfig>
  ): Promise<User> => {
    return this.client
      .fetchQuery({
        queryKey: userFindByIdQueryKey(userId),
        queryFn: () => userFindById(userId, options),
      })
      .then(({ data }) => toUser(data));
  };

  createUser: UserRepository['createUser'] = ({
    name,
    username,
    roleId,
    password,
  }) => {
    return userCreate({ name, username, roleId, password }).then(
      () => undefined,
      throwRejection
    );
  };

  updateUser: UserRepository['updateUser'] = (
    { name, username, roleId },
    userId
  ) => {
    return userUpdateById(userId, { name, username, roleId }).then(
      () => undefined,
      throwRejection
    );
  };

  resetUserPassword: UserRepository['resetUserPassword'] = (
    { password },
    userId
  ) => {
    return userUpdatePasswordById(userId, { password }).then(
      () => undefined,
      throwRejection
    );
  };

  deactivateUserById: UserRepository['deactivateUserById'] = (userId) => {
    return userDeleteById(userId).then(() => undefined, throwRejection);
  };
}
