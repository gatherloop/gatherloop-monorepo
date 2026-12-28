import {
  ProfileFindUsecase,
  ProfileFindState,
  ProfileFindAction,
} from './profileFind';
import { MockProfileRepository } from '../../data/mock';
import { UsecaseTester, flushPromises } from '../../utils/usecase';

const createTester = (repository: MockProfileRepository) =>
  new UsecaseTester<
    ProfileFindUsecase,
    ProfileFindState,
    ProfileFindAction,
    undefined
  >(new ProfileFindUsecase(repository));

describe('ProfileFindUsecase', () => {
  it('transitions loading → loaded with the profile', async () => {
    const repository = new MockProfileRepository();
    const tester = createTester(repository);

    expect(tester.state.type).toBe('loading');
    expect(tester.state.profile).toBeNull();

    await flushPromises();
    expect(tester.state.type).toBe('loaded');
    expect(tester.state.profile).toEqual(repository.profile);
  });

  it('transitions loading → error → loading → loaded on retry', async () => {
    const repository = new MockProfileRepository();
    repository.setShouldFail(true);
    const tester = createTester(repository);

    await flushPromises();
    expect(tester.state.type).toBe('error');
    expect(tester.state.errorMessage).toBe('Failed to fetch profile');
    expect(tester.state.profile).toBeNull();

    repository.setShouldFail(false);
    tester.dispatch({ type: 'FETCH' });
    expect(tester.state.type).toBe('loading');

    await flushPromises();
    expect(tester.state.type).toBe('loaded');
    expect(tester.state.profile).toEqual(repository.profile);
  });
});
