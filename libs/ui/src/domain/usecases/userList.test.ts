import {
  UserListUsecase,
  UserListAction,
  UserListState,
  UserListParams,
} from './userList';
import { MockUserRepository } from '../../data/mock';
import { UsecaseTester, flushPromises } from '../../utils/usecase';

describe('UserListUsecase', () => {
  describe('success flow', () => {
    it('should transition loading → loaded → revalidating → loaded', async () => {
      const repository = new MockUserRepository();
      const usecase = new UserListUsecase(repository, { users: [] });
      const userList = new UsecaseTester<
        UserListUsecase,
        UserListState,
        UserListAction,
        UserListParams
      >(usecase);

      expect(userList.state).toEqual({
        type: 'loading',
        users: [],
        errorMessage: null,
      });

      await flushPromises();
      expect(userList.state).toEqual({
        type: 'loaded',
        users: repository.users,
        errorMessage: null,
      });

      userList.dispatch({ type: 'FETCH' });
      expect(userList.state).toEqual({
        type: 'revalidating',
        users: repository.users,
        errorMessage: null,
      });

      await flushPromises();
      expect(userList.state).toEqual({
        type: 'loaded',
        users: repository.users,
        errorMessage: null,
      });
    });
  });

  describe('failed flow', () => {
    it('should transition loading → error → loading → loaded', async () => {
      const repository = new MockUserRepository();
      repository.setShouldFail(true);
      const usecase = new UserListUsecase(repository, { users: [] });
      const userList = new UsecaseTester<
        UserListUsecase,
        UserListState,
        UserListAction,
        UserListParams
      >(usecase);

      expect(userList.state).toEqual({
        type: 'loading',
        users: [],
        errorMessage: null,
      });

      await flushPromises();
      expect(userList.state).toEqual({
        type: 'error',
        users: [],
        errorMessage: 'Failed to fetch users',
      });

      repository.setShouldFail(false);
      userList.dispatch({ type: 'FETCH' });
      expect(userList.state).toEqual({
        type: 'loading',
        users: [],
        errorMessage: null,
      });

      await flushPromises();
      expect(userList.state).toEqual({
        type: 'loaded',
        users: repository.users,
        errorMessage: null,
      });
    });
  });

  it('show loaded state when initial data is given', async () => {
    const repository = new MockUserRepository();

    const users = [
      {
        id: 1,
        name: 'User Test 1',
        username: 'test',
        role: { id: 2, name: 'Cashier', isSuperAdmin: false },
        createdAt: new Date().toISOString(),
      },
    ];

    const usecase = new UserListUsecase(repository, { users });

    const userList = new UsecaseTester<
      UserListUsecase,
      UserListState,
      UserListAction,
      UserListParams
    >(usecase);

    expect(userList.state).toEqual({
      type: 'loaded',
      users,
      errorMessage: null,
    });
  });
});
