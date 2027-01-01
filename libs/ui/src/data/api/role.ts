import { QueryClient } from '@tanstack/react-query';
// eslint-disable-next-line @nx/enforce-module-boundaries
import {
  roleCreate,
  roleDeleteById,
  roleFindById,
  roleFindByIdQueryKey,
  roleList,
  roleListQueryKey,
  roleUpdateById,
} from '../../../../api-contract/src';
import { Role, RoleRepository } from '../../domain';
import { throwRejection } from './requestRejectedError';
import { RequestConfig } from '@kubb/swagger-client/client';
import { toApiRole, toRole } from './role.transformer';

export class ApiRoleRepository implements RoleRepository {
  client: QueryClient;

  constructor(client: QueryClient) {
    this.client = client;
  }

  fetchRoleList = (options?: Partial<RequestConfig>): Promise<Role[]> => {
    return this.client
      .fetchQuery({
        queryKey: roleListQueryKey(),
        queryFn: () => roleList(options),
      })
      .then((data) => data.data.map(toRole));
  };

  fetchRoleById = (roleId: number, options?: Partial<RequestConfig>) => {
    return this.client
      .fetchQuery({
        queryKey: roleFindByIdQueryKey(roleId),
        queryFn: () => roleFindById(roleId, options),
      })
      .then(({ data }) => toRole(data));
  };

  createRole: RoleRepository['createRole'] = (formValues) => {
    return roleCreate(toApiRole(formValues)).then(() => undefined, throwRejection);
  };

  updateRole: RoleRepository['updateRole'] = (formValues, roleId) => {
    return roleUpdateById(roleId, toApiRole(formValues)).then(
      () => undefined,
      throwRejection
    );
  };

  deleteRoleById: RoleRepository['deleteRoleById'] = (roleId) => {
    return roleDeleteById(roleId).then(() => undefined, throwRejection);
  };
}
