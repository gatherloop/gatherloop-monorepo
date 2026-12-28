import {
  ProfileUpdateUsecase,
  ProfileUpdateState,
  ProfileUpdateAction,
  ProfileUpdateParams,
} from './profileUpdate';
import { MockProfileRepository } from '../../data/mock';
import { UsecaseTester, flushPromises } from '../../utils/usecase';

const createTester = (usecase: ProfileUpdateUsecase) =>
  new UsecaseTester<
    ProfileUpdateUsecase,
    ProfileUpdateState,
    ProfileUpdateAction,
    ProfileUpdateParams
  >(usecase);

describe('ProfileUpdateUsecase', () => {
  it('fetches the profile when not preloaded', async () => {
    const repository = new MockProfileRepository();
    const tester = createTester(
      new ProfileUpdateUsecase(repository, { profile: null })
    );

    expect(tester.state.type).toBe('loading');

    await flushPromises();
    expect(tester.state.type).toBe('loaded');
    expect(tester.state.values).toEqual({
      username: repository.profile.username,
      name: repository.profile.name,
    });
    expect(tester.state.profile).toEqual(repository.profile);
  });

  it('starts loaded when the profile is preloaded', () => {
    const repository = new MockProfileRepository();
    const tester = createTester(
      new ProfileUpdateUsecase(repository, { profile: repository.profile })
    );

    expect(tester.state.type).toBe('loaded');
    expect(tester.state.values.username).toBe(repository.profile.username);
  });

  it('transitions loaded → submitting → submitSuccess → loaded', async () => {
    const repository = new MockProfileRepository();
    const tester = createTester(
      new ProfileUpdateUsecase(repository, { profile: repository.profile })
    );

    tester.dispatch({
      type: 'SUBMIT',
      values: { username: 'newadmin', name: 'New Admin' },
    });
    expect(tester.state.type).toBe('submitting');

    await flushPromises();
    expect(tester.state.type).toBe('loaded');
    expect(repository.profile.username).toBe('newadmin');
    expect(repository.profile.name).toBe('New Admin');
    expect(tester.state.profile).toMatchObject({
      username: 'newadmin',
      name: 'New Admin',
    });
  });

  it('accepts another submit after a successful one', async () => {
    const repository = new MockProfileRepository();
    const tester = createTester(
      new ProfileUpdateUsecase(repository, { profile: repository.profile })
    );

    tester.dispatch({
      type: 'SUBMIT',
      values: { username: 'first', name: 'First' },
    });
    await flushPromises();

    tester.dispatch({
      type: 'SUBMIT',
      values: { username: 'second', name: 'Second' },
    });
    expect(tester.state.type).toBe('submitting');

    await flushPromises();
    expect(repository.profile.username).toBe('second');
  });

  it('transitions loading → error → loading → loaded on fetch retry', async () => {
    const repository = new MockProfileRepository();
    repository.setShouldFail(true);
    const tester = createTester(
      new ProfileUpdateUsecase(repository, { profile: null })
    );

    await flushPromises();
    expect(tester.state.type).toBe('error');
    expect(tester.state.errorMessage).toBe('Failed to fetch profile');

    repository.setShouldFail(false);
    tester.dispatch({ type: 'FETCH' });
    expect(tester.state.type).toBe('loading');

    await flushPromises();
    expect(tester.state.type).toBe('loaded');
  });

  it('transitions to submitError when the update fails, then back to loaded on cancel', async () => {
    const repository = new MockProfileRepository();
    const tester = createTester(
      new ProfileUpdateUsecase(repository, { profile: repository.profile })
    );
    repository.setShouldFail(true);

    tester.dispatch({
      type: 'SUBMIT',
      values: { username: 'newadmin', name: 'New Admin' },
    });
    await flushPromises();
    expect(tester.state.type).toBe('submitError');
    expect(tester.state.errorMessage).toBe('Submit failed');
    expect(tester.state.profile).toMatchObject({ username: 'admin' });

    tester.dispatch({ type: 'SUBMIT_CANCEL' });
    expect(tester.state.type).toBe('loaded');
  });
});
