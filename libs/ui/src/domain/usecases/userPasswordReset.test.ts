import {
  UserPasswordResetAction,
  UserPasswordResetParams,
  UserPasswordResetState,
  UserPasswordResetUsecase,
} from './userPasswordReset';
import { MockUserRepository } from '../../data/mock';
import { UsecaseTester, flushPromises } from '../../utils/usecase';

const createTester = (repository: MockUserRepository) =>
  new UsecaseTester<
    UserPasswordResetUsecase,
    UserPasswordResetState,
    UserPasswordResetAction,
    UserPasswordResetParams
  >(new UserPasswordResetUsecase(repository, { userId: 2 }));

describe('UserPasswordResetUsecase', () => {
  it('resets the password of the given user', async () => {
    const repository = new MockUserRepository();
    const tester = createTester(repository);

    tester.dispatch({ type: 'SUBMIT', values: { password: 'new password' } });
    expect(tester.state.type).toBe('submitting');
    await flushPromises();

    expect(tester.state.type).toBe('submitSuccess');
    expect(repository.passwords).toEqual({ 2: 'new password' });
  });

  it('allows another try after a failure', async () => {
    const repository = new MockUserRepository();
    repository.setShouldFail(true);
    const tester = createTester(repository);

    tester.dispatch({ type: 'SUBMIT', values: { password: 'new password' } });
    await flushPromises();
    expect(tester.state.errorMessage).toBe(
      'Failed to submit. Please try again.'
    );

    repository.setShouldFail(false);
    tester.dispatch({ type: 'SUBMIT', values: { password: 'new password' } });
    await flushPromises();
    expect(tester.state.type).toBe('submitSuccess');
  });
});
