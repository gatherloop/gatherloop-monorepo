import {
  RoleCreateUsecase,
  RoleCreateState,
  RoleCreateAction,
} from './roleCreate';
import { MockRoleRepository } from '../../data/mock';
import { UsecaseTester, flushPromises } from '../../utils/usecase';

const createTester = (repository: MockRoleRepository) =>
  new UsecaseTester<
    RoleCreateUsecase,
    RoleCreateState,
    RoleCreateAction,
    undefined
  >(new RoleCreateUsecase(repository));

const values: RoleCreateState['values'] = {
  name: 'Kitchen',
  permissions: ['kds_device.view'],
};

describe('RoleCreateUsecase', () => {
  it('creates the role', async () => {
    const repository = new MockRoleRepository();
    const tester = createTester(repository);

    tester.dispatch({ type: 'SUBMIT', values });
    expect(tester.state.type).toBe('submitting');

    await flushPromises();
    expect(tester.state.type).toBe('submitSuccess');
    expect(repository.roles).toContainEqual(expect.objectContaining(values));
  });

  it('keeps the values and shows a general message when the request fails', async () => {
    const repository = new MockRoleRepository();
    repository.setShouldFail(true);
    const tester = createTester(repository);

    tester.dispatch({ type: 'SUBMIT', values });
    await flushPromises();

    expect(tester.state).toEqual({
      type: 'submitError',
      errorMessage: 'Failed to submit. Please try again.',
      values,
    });
  });

  it('shows why the API rejected the role and allows another try', async () => {
    const repository = new MockRoleRepository();
    repository.setRejection('Role name already exists');
    const tester = createTester(repository);

    tester.dispatch({ type: 'SUBMIT', values });
    await flushPromises();
    expect(tester.state.errorMessage).toBe('Role name already exists');

    repository.setRejection(null);
    tester.dispatch({ type: 'SUBMIT', values });
    await flushPromises();
    expect(tester.state.type).toBe('submitSuccess');
  });
});
