import {
  RoleListUsecase,
  RoleListAction,
  RoleListState,
  RoleListParams,
} from './roleList';
import { MockRoleRepository } from '../../data/mock';
import { UsecaseTester, flushPromises } from '../../utils/usecase';

describe('RoleListUsecase', () => {
  describe('success flow', () => {
    it('should transition loading → loaded → revalidating → loaded', async () => {
      const repository = new MockRoleRepository();
      const usecase = new RoleListUsecase(repository, { roles: [] });
      const roleList = new UsecaseTester<
        RoleListUsecase,
        RoleListState,
        RoleListAction,
        RoleListParams
      >(usecase);

      expect(roleList.state).toEqual({
        type: 'loading',
        roles: [],
        errorMessage: null,
      });

      await flushPromises();
      expect(roleList.state).toEqual({
        type: 'loaded',
        roles: repository.roles,
        errorMessage: null,
      });

      roleList.dispatch({ type: 'FETCH' });
      expect(roleList.state).toEqual({
        type: 'revalidating',
        roles: repository.roles,
        errorMessage: null,
      });

      await flushPromises();
      expect(roleList.state).toEqual({
        type: 'loaded',
        roles: repository.roles,
        errorMessage: null,
      });
    });
  });

  describe('failed flow', () => {
    it('should transition loading → error → loading → loaded', async () => {
      const repository = new MockRoleRepository();
      repository.setShouldFail(true);
      const usecase = new RoleListUsecase(repository, { roles: [] });
      const roleList = new UsecaseTester<
        RoleListUsecase,
        RoleListState,
        RoleListAction,
        RoleListParams
      >(usecase);

      expect(roleList.state).toEqual({
        type: 'loading',
        roles: [],
        errorMessage: null,
      });

      await flushPromises();
      expect(roleList.state).toEqual({
        type: 'error',
        roles: [],
        errorMessage: 'Failed to fetch roles',
      });

      repository.setShouldFail(false);
      roleList.dispatch({ type: 'FETCH' });
      expect(roleList.state).toEqual({
        type: 'loading',
        roles: [],
        errorMessage: null,
      });

      await flushPromises();
      expect(roleList.state).toEqual({
        type: 'loaded',
        roles: repository.roles,
        errorMessage: null,
      });
    });
  });

  it('show loaded state when initial data is given', async () => {
    const repository = new MockRoleRepository();

    const roles = [
      {
        id: 1,
        name: 'Role Test 1',
        isSuperAdmin: false,
        permissions: [],
        createdAt: new Date().toISOString(),
      },
    ];

    const usecase = new RoleListUsecase(repository, { roles });

    const roleList = new UsecaseTester<
      RoleListUsecase,
      RoleListState,
      RoleListAction,
      RoleListParams
    >(usecase);

    expect(roleList.state).toEqual({
      type: 'loaded',
      roles,
      errorMessage: null,
    });
  });
});
