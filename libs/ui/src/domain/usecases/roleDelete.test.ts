import {
  RoleDeleteUsecase,
  RoleDeleteState,
  RoleDeleteAction,
} from './roleDelete';
import { MockRoleRepository } from '../../data/mock';
import { UsecaseTester, flushPromises } from '../../utils/usecase';

const createTester = (repository: MockRoleRepository) =>
  new UsecaseTester<
    RoleDeleteUsecase,
    RoleDeleteState,
    RoleDeleteAction,
    undefined
  >(new RoleDeleteUsecase(repository));

describe('RoleDeleteUsecase', () => {
  it('deletes the role after confirmation', async () => {
    const repository = new MockRoleRepository();
    const tester = createTester(repository);

    tester.dispatch({ type: 'SHOW_CONFIRMATION', roleId: 2 });
    expect(tester.state.type).toBe('shown');

    tester.dispatch({ type: 'DELETE' });
    expect(tester.state.type).toBe('deleting');

    await flushPromises();
    expect(tester.state.type).toBe('hidden');
    expect(repository.roles.map(({ id }) => id)).toEqual([1]);
  });

  it('deletes nothing when cancelled', () => {
    const repository = new MockRoleRepository();
    const tester = createTester(repository);

    tester.dispatch({ type: 'SHOW_CONFIRMATION', roleId: 2 });
    tester.dispatch({ type: 'HIDE_CONFIRMATION' });

    expect(tester.state.type).toBe('hidden');
    expect(repository.roles).toHaveLength(2);
  });

  it.each([
    ['Role is still assigned to 2 user(s)', 'Role is still assigned to 2 user(s)'],
    [null, 'Delete Role Error'],
  ])('returns to the confirmation when rejected with %p', async (rejection, message) => {
    const repository = new MockRoleRepository();
    if (rejection) repository.setRejection(rejection);
    else repository.setShouldFail(true);
    const tester = createTester(repository);

    tester.dispatch({ type: 'SHOW_CONFIRMATION', roleId: 2 });
    tester.dispatch({ type: 'DELETE' });
    await flushPromises();

    expect(tester.state).toEqual({
      type: 'shown',
      roleId: 2,
      errorMessage: message,
    });
  });
});
