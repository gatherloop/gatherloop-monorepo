import {
  UserUpdateAction,
  UserUpdateParams,
  UserUpdateState,
  UserUpdateUsecase,
} from './userUpdate';
import { MockRoleRepository, MockUserRepository } from '../../data/mock';
import { UsecaseTester, flushPromises } from '../../utils/usecase';

const createTester = (
  userRepository: MockUserRepository,
  params: UserUpdateParams = { userId: 2, user: null, roles: [] }
) =>
  new UsecaseTester<
    UserUpdateUsecase,
    UserUpdateState,
    UserUpdateAction,
    UserUpdateParams
  >(new UserUpdateUsecase(userRepository, new MockRoleRepository(), params));

describe('UserUpdateUsecase', () => {
  it('fetches the user with the roles and saves the new role', async () => {
    const userRepository = new MockUserRepository();
    const tester = createTester(userRepository);
    expect(tester.state.type).toBe('loading');

    await flushPromises();
    expect(tester.state.type).toBe('loaded');
    expect(tester.state.values).toEqual({
      name: 'Kasir',
      username: 'kasir',
      roleId: 2,
    });

    tester.dispatch({
      type: 'SUBMIT',
      values: { ...tester.state.values, roleId: 1 },
    });
    await flushPromises();

    expect(tester.state.type).toBe('submitSuccess');
    expect(userRepository.users[1].role.name).toBe('Super Admin');
  });

  it('starts loaded with the values given by the page', () => {
    const userRepository = new MockUserRepository();
    const tester = createTester(userRepository, {
      userId: 1,
      user: userRepository.users[0],
      roles: new MockRoleRepository().roles,
    });

    expect(tester.state.type).toBe('loaded');
    expect(tester.state.values.username).toBe('admin');
  });

  it('recovers from a failed fetch', async () => {
    const userRepository = new MockUserRepository();
    userRepository.setShouldFail(true);
    const tester = createTester(userRepository);

    await flushPromises();
    expect(tester.state.type).toBe('error');

    userRepository.setShouldFail(false);
    tester.dispatch({ type: 'FETCH' });
    await flushPromises();
    expect(tester.state.type).toBe('loaded');
  });

  it('shows why the API rejected the change', async () => {
    const userRepository = new MockUserRepository();
    const tester = createTester(userRepository);
    await flushPromises();
    userRepository.setRejection('Username already taken');

    tester.dispatch({ type: 'SUBMIT', values: tester.state.values });
    await flushPromises();

    expect(tester.state.type).toBe('submitError');
    expect(tester.state.errorMessage).toBe('Username already taken');
  });
});
