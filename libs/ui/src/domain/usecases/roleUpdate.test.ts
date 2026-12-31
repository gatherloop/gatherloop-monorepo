import {
  RoleUpdateUsecase,
  RoleUpdateState,
  RoleUpdateAction,
  RoleUpdateParams,
} from './roleUpdate';
import { MockRoleRepository } from '../../data/mock';
import { UsecaseTester, flushPromises } from '../../utils/usecase';

const createTester = (
  repository: MockRoleRepository,
  params: RoleUpdateParams
) =>
  new UsecaseTester<
    RoleUpdateUsecase,
    RoleUpdateState,
    RoleUpdateAction,
    RoleUpdateParams
  >(new RoleUpdateUsecase(repository, params));

describe('RoleUpdateUsecase', () => {
  it('fetches the role and saves the changes', async () => {
    const repository = new MockRoleRepository();
    const tester = createTester(repository, { roleId: 2, role: null });
    expect(tester.state.type).toBe('loading');

    await flushPromises();
    expect(tester.state).toEqual({
      type: 'loaded',
      errorMessage: null,
      isLocked: false,
      values: {
        name: 'Cashier',
        permissions: ['transaction.view', 'transaction.create', 'rental.view'],
      },
    });

    tester.dispatch({
      type: 'SUBMIT',
      values: { name: 'Cashier', permissions: ['rental.view'] },
    });
    await flushPromises();

    expect(tester.state.type).toBe('submitSuccess');
    expect(repository.roles[1].permissions).toEqual(['rental.view']);
  });

  it('recovers from a failed fetch', async () => {
    const repository = new MockRoleRepository();
    repository.setShouldFail(true);
    const tester = createTester(repository, { roleId: 2, role: null });

    await flushPromises();
    expect(tester.state.type).toBe('error');

    repository.setShouldFail(false);
    tester.dispatch({ type: 'FETCH' });
    await flushPromises();
    expect(tester.state.type).toBe('loaded');
  });

  it('shows why the API rejected the change', async () => {
    const repository = new MockRoleRepository();
    repository.setRejection('Role name already exists');
    const role = repository.roles[1];
    const tester = createTester(repository, { roleId: 2, role });

    tester.dispatch({
      type: 'SUBMIT',
      values: { name: 'Super Admin', permissions: [] },
    });
    await flushPromises();

    expect(tester.state.type).toBe('submitError');
    expect(tester.state.errorMessage).toBe('Role name already exists');
  });

  it('never submits the super admin role', async () => {
    const repository = new MockRoleRepository();
    const tester = createTester(repository, { roleId: 1, role: null });
    await flushPromises();
    expect(tester.state.isLocked).toBe(true);

    tester.dispatch({
      type: 'SUBMIT',
      values: { name: 'Renamed', permissions: [] },
    });

    expect(tester.state.type).toBe('loaded');
  });
});
