import {
  OPERATIONAL_STATUS_REFRESH_MS,
  OperationalStatusAction,
  OperationalStatusParams,
  OperationalStatusState,
  OperationalStatusUsecase,
} from './operationalStatus';
import {
  closedOperationalStatus,
  MockOperationalStatusRepository,
  openOperationalStatus,
} from '../../data/mock';
import { UsecaseTester } from '../../utils/usecase';

const flushMicrotasks = () => jest.advanceTimersByTimeAsync(0);

const createTester = (
  repository: MockOperationalStatusRepository,
  status: OperationalStatusParams['status']
) =>
  new UsecaseTester<
    OperationalStatusUsecase,
    OperationalStatusState,
    OperationalStatusAction,
    OperationalStatusParams
  >(new OperationalStatusUsecase(repository, { status }));

describe('OperationalStatusUsecase', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('starts loaded with the seeded status', () => {
    const tester = createTester(
      new MockOperationalStatusRepository(),
      closedOperationalStatus
    );

    expect(tester.state).toEqual({
      type: 'loaded',
      status: closedOperationalStatus,
    });
  });

  it('fetches the status when none was seeded', async () => {
    const tester = createTester(new MockOperationalStatusRepository(), null);
    expect(tester.state.type).toBe('loading');

    await flushMicrotasks();

    expect(tester.state.status).toEqual(openOperationalStatus);
  });

  it('notices closing and reopening, keeping the known status while it refreshes', async () => {
    const repository = new MockOperationalStatusRepository();
    const tester = createTester(repository, openOperationalStatus);

    repository.status = closedOperationalStatus;
    jest.advanceTimersByTime(OPERATIONAL_STATUS_REFRESH_MS);
    expect(tester.state).toEqual({
      type: 'loading',
      status: openOperationalStatus,
    });
    await flushMicrotasks();
    expect(tester.state.status?.isOpen).toBe(false);

    repository.status = openOperationalStatus;
    await jest.advanceTimersByTimeAsync(OPERATIONAL_STATUS_REFRESH_MS);
    expect(tester.state.status?.isOpen).toBe(true);
  });

  it('forgets the status when refreshing fails, then recovers', async () => {
    const repository = new MockOperationalStatusRepository();
    const tester = createTester(repository, closedOperationalStatus);

    repository.setShouldFail(true);
    await jest.advanceTimersByTimeAsync(OPERATIONAL_STATUS_REFRESH_MS);
    expect(tester.state).toEqual({ type: 'error', status: null });

    repository.setShouldFail(false);
    await jest.advanceTimersByTimeAsync(OPERATIONAL_STATUS_REFRESH_MS);
    expect(tester.state.status).toEqual(openOperationalStatus);
  });

  it('keeps a single refresh timer after a manual fetch', async () => {
    const repository = new MockOperationalStatusRepository();
    const fetchStatus = jest.spyOn(repository, 'fetchOperationalStatus');
    const tester = createTester(repository, openOperationalStatus);

    tester.dispatch({ type: 'FETCH' });
    await flushMicrotasks();
    await jest.advanceTimersByTimeAsync(OPERATIONAL_STATUS_REFRESH_MS);

    expect(fetchStatus).toHaveBeenCalledTimes(2);
  });
});
