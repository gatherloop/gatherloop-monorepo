import {
  UserDeactivateUsecase,
  UserDeactivateState,
  UserDeactivateAction,
} from './userDeactivate';
import { MockUserRepository } from '../../data/mock';
import { UsecaseTester, flushPromises } from '../../utils/usecase';

const createTester = (repository: MockUserRepository) =>
  new UsecaseTester<
    UserDeactivateUsecase,
    UserDeactivateState,
    UserDeactivateAction,
    undefined
  >(new UserDeactivateUsecase(repository));

describe('UserDeactivateUsecase', () => {
  it('deactivates the user after confirmation', async () => {
    const repository = new MockUserRepository();
    const tester = createTester(repository);

    tester.dispatch({ type: 'SHOW_CONFIRMATION', userId: 2 });
    expect(tester.state.type).toBe('shown');

    tester.dispatch({ type: 'DEACTIVATE' });
    expect(tester.state.type).toBe('deactivating');

    await flushPromises();
    expect(tester.state.type).toBe('hidden');
    expect(repository.users.map(({ id }) => id)).toEqual([1]);
  });

  it('changes nothing when cancelled', () => {
    const repository = new MockUserRepository();
    const tester = createTester(repository);

    tester.dispatch({ type: 'SHOW_CONFIRMATION', userId: 2 });
    tester.dispatch({ type: 'HIDE_CONFIRMATION' });

    expect(tester.state.type).toBe('hidden');
    expect(repository.users).toHaveLength(2);
  });

  it.each([
    [
      'The last super admin cannot be demoted or deactivated',
      'The last super admin cannot be demoted or deactivated',
    ],
    [null, 'Deactivate User Error'],
  ])(
    'returns to the confirmation when rejected with %p',
    async (rejection, message) => {
      const repository = new MockUserRepository();
      if (rejection) repository.setRejection(rejection);
      else repository.setShouldFail(true);
      const tester = createTester(repository);

      tester.dispatch({ type: 'SHOW_CONFIRMATION', userId: 2 });
      tester.dispatch({ type: 'DEACTIVATE' });
      await flushPromises();

      expect(tester.state).toEqual({
        type: 'shown',
        userId: 2,
        errorMessage: message,
      });
    }
  );
});
