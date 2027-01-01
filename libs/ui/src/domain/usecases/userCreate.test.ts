import {
  UserCreateAction,
  UserCreateParams,
  UserCreateState,
  UserCreateUsecase,
} from './userCreate';
import { MockRoleRepository, MockUserRepository } from '../../data/mock';
import { UsecaseTester, flushPromises } from '../../utils/usecase';

const createTester = (
  userRepository: MockUserRepository,
  roleRepository = new MockRoleRepository()
) =>
  new UsecaseTester<
    UserCreateUsecase,
    UserCreateState,
    UserCreateAction,
    UserCreateParams
  >(new UserCreateUsecase(userRepository, roleRepository, { roles: [] }));

const values: UserCreateState['values'] = {
  name: 'Budi',
  username: 'budi',
  roleId: 2,
  password: 'password',
};

describe('UserCreateUsecase', () => {
  it('fetches the roles and creates the user', async () => {
    const userRepository = new MockUserRepository();
    const tester = createTester(userRepository);
    expect(tester.state.type).toBe('loading');

    await flushPromises();
    expect(tester.state.type).toBe('loaded');
    expect(tester.state.roles.map(({ name }) => name)).toEqual([
      'Super Admin',
      'Cashier',
    ]);

    tester.dispatch({ type: 'SUBMIT', values });
    await flushPromises();

    expect(tester.state.type).toBe('submitSuccess');
    expect(userRepository.users[2]).toEqual(
      expect.objectContaining({ name: 'Budi', username: 'budi' })
    );
    expect(userRepository.passwords[3]).toBe('password');
  });

  it('recovers from a failed role fetch', async () => {
    const roleRepository = new MockRoleRepository();
    roleRepository.setShouldFail(true);
    const tester = createTester(new MockUserRepository(), roleRepository);

    await flushPromises();
    expect(tester.state.type).toBe('error');

    roleRepository.setShouldFail(false);
    tester.dispatch({ type: 'FETCH' });
    await flushPromises();
    expect(tester.state.type).toBe('loaded');
  });

  it('shows why the API rejected the user and allows another try', async () => {
    const userRepository = new MockUserRepository();
    userRepository.setRejection('Username already taken');
    const tester = createTester(userRepository);
    await flushPromises();

    tester.dispatch({ type: 'SUBMIT', values });
    await flushPromises();
    expect(tester.state.errorMessage).toBe('Username already taken');

    userRepository.setRejection(null);
    tester.dispatch({ type: 'SUBMIT', values });
    await flushPromises();
    expect(tester.state.type).toBe('submitSuccess');
  });
});
