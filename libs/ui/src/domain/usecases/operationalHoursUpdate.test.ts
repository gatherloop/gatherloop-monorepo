import {
  OperationalHoursUpdateAction,
  OperationalHoursUpdateParams,
  OperationalHoursUpdateState,
  OperationalHoursUpdateUsecase,
} from './operationalHoursUpdate';
import { toOperationalHoursForm } from '../entities';
import { MockOperationalHoursRepository } from '../../data/mock';
import { UsecaseTester, flushPromises } from '../../utils/usecase';

const createTester = (
  repository: MockOperationalHoursRepository,
  isPreloaded: boolean
) =>
  new UsecaseTester<
    OperationalHoursUpdateUsecase,
    OperationalHoursUpdateState,
    OperationalHoursUpdateAction,
    OperationalHoursUpdateParams
  >(
    new OperationalHoursUpdateUsecase(repository, {
      operationalHours: isPreloaded ? repository.operationalHours : null,
    })
  );

describe('OperationalHoursUpdateUsecase', () => {
  it('fetches the schedule when not preloaded', async () => {
    const repository = new MockOperationalHoursRepository();
    const tester = createTester(repository, false);
    expect(tester.state.type).toBe('loading');

    await flushPromises();

    expect(tester.state.type).toBe('loaded');
    expect(tester.state.values).toEqual(
      toOperationalHoursForm(repository.operationalHours)
    );
  });

  it('starts loaded when preloaded', () => {
    const tester = createTester(new MockOperationalHoursRepository(), true);
    expect(tester.state.type).toBe('loaded');
    expect(tester.state.values.weeklyHours).toHaveLength(7);
  });

  it('recovers from a failed fetch on retry', async () => {
    const repository = new MockOperationalHoursRepository();
    repository.setShouldFail(true);
    const tester = createTester(repository, false);
    await flushPromises();
    expect(tester.state.type).toBe('error');
    expect(tester.state.errorMessage).toBe('Failed to fetch operational hours');

    repository.setShouldFail(false);
    tester.dispatch({ type: 'FETCH' });
    await flushPromises();

    expect(tester.state.type).toBe('loaded');
  });

  it('takes over the schedule as the server stored it', async () => {
    const repository = new MockOperationalHoursRepository();
    const tester = createTester(repository, true);
    const pastDate = {
      date: '2020-01-01',
      note: '',
      isClosed: true,
      openTime: '00:00',
      closeTime: '24:00',
    };

    tester.dispatch({
      type: 'SUBMIT',
      values: {
        ...tester.state.values,
        timezone: 'Asia/Jayapura',
        specialDates: [pastDate, { ...pastDate, date: '2027-08-17' }],
      },
    });
    expect(tester.state.type).toBe('submitting');
    await flushPromises();

    expect(tester.state.type).toBe('loaded');
    expect(tester.state.savedCount).toBe(1);
    expect(tester.state.values.timezone).toBe('Asia/Jayapura');
    expect(tester.state.values.specialDates.map(({ date }) => date)).toEqual([
      '2027-08-17',
    ]);
  });

  it('keeps the submitted values when saving fails, then accepts a retry', async () => {
    const repository = new MockOperationalHoursRepository();
    const tester = createTester(repository, true);
    repository.setShouldFail(true);
    const values = { ...tester.state.values, specialDates: [] };

    tester.dispatch({ type: 'SUBMIT', values });
    await flushPromises();
    expect(tester.state.type).toBe('submitError');
    expect(tester.state.values).toEqual(values);
    expect(tester.state.savedCount).toBe(0);

    repository.setShouldFail(false);
    tester.dispatch({ type: 'SUBMIT', values });
    await flushPromises();
    expect(tester.state.type).toBe('loaded');
  });
});
