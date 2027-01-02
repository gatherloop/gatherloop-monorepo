import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OperationalHoursHandler } from './OperationalHoursHandler';
import {
  MockAuthRepository,
  MockOperationalHoursRepository,
  MockProfileRepository,
} from '../../../data/mock';
import {
  AuthLogoutUsecase,
  OperationalHoursUpdateUsecase,
  Permission,
  ProfileFindUsecase,
} from '../../../domain';
import { flushPromises } from '../../../utils/testUtils';
import { renderWithPermissions } from '../permissionTestUtils';

jest.mock('solito/router', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
}));

const mockToastShow = jest.fn();
jest.mock('@tamagui/toast', () => ({
  useToastController: () => ({ show: mockToastShow }),
}));

const flush = () =>
  act(async () => {
    await flushPromises();
  });

const renderHandler = async ({
  permissions = ['operational_hours.view', 'operational_hours.update'],
  shouldFail = false,
}: { permissions?: Permission[]; shouldFail?: boolean } = {}) => {
  const repository = new MockOperationalHoursRepository();
  repository.setShouldFail(shouldFail);
  renderWithPermissions(
    <OperationalHoursHandler
      authLogoutUsecase={new AuthLogoutUsecase(new MockAuthRepository())}
      profileFindUsecase={new ProfileFindUsecase(new MockProfileRepository())}
      operationalHoursUpdateUsecase={
        new OperationalHoursUpdateUsecase(repository, {
          operationalHours: null,
        })
      }
    />,
    permissions
  );
  await flush();
  return { repository, user: userEvent.setup() };
};

const save = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole('button', { name: 'Save' }));
  await flush();
};

const replaceText = async (
  user: ReturnType<typeof userEvent.setup>,
  name: string,
  text: string
) => {
  const input = screen.getByRole('textbox', { name });
  await user.clear(input);
  await user.type(input, text);
};

describe('OperationalHoursHandler', () => {
  beforeEach(() => jest.clearAllMocks());

  it('shows the schedule, hiding the times of a closed day', async () => {
    await renderHandler();

    expect(screen.getByText('Currently open')).toBeTruthy();
    expect(screen.getByText('Cafe time: 2027-01-01 12:00')).toBeTruthy();
    expect(
      screen.getByRole('option', { name: /Jakarta/, selected: true })
    ).toBeTruthy();
    expect(
      screen.getByRole('textbox', { name: 'Tuesday opens' })
    ).toHaveProperty('value', '10:00');
    expect(screen.queryByRole('textbox', { name: 'Monday opens' })).toBeNull();
    expect(
      screen.getByRole('textbox', { name: 'Special date 1 date' })
    ).toHaveProperty('value', '2027-03-10');
  });

  it('saves changed hours and a newly closed day', async () => {
    const { repository, user } = await renderHandler();

    await replaceText(user, 'Tuesday opens', '08:30');
    await user.click(screen.getByRole('switch', { name: 'Sunday open' }));
    await save(user);

    const findDay = (weekday: number) =>
      repository.operationalHours.weeklyHours.find(
        (hours) => hours.weekday === weekday
      );
    expect(findDay(2)).toMatchObject({ openTime: '08:30', isClosed: false });
    expect(findDay(0)).toMatchObject({ isClosed: true });
    expect(mockToastShow).toHaveBeenCalledWith(
      'Update Operational Hours Success'
    );
  });

  it('saves a changed timezone', async () => {
    const { repository, user } = await renderHandler();

    await user.click(screen.getByRole('option', { name: /Jayapura/ }));
    await save(user);

    expect(repository.operationalHours.timezone).toBe('Asia/Jayapura');
    expect(
      screen.getByRole('option', { name: /Jayapura/, selected: true })
    ).toBeTruthy();
  });

  it('adds and removes special dates, and drops a past one after saving', async () => {
    const { repository, user } = await renderHandler();

    await user.click(
      screen.getByRole('button', { name: 'Remove special date 1' })
    );
    await user.click(screen.getByRole('button', { name: 'Add special date' }));
    await replaceText(user, 'Special date 1 date', '2027-08-17');
    await user.click(screen.getByRole('button', { name: 'Add special date' }));
    await replaceText(user, 'Special date 2 date', '2020-01-01');
    await save(user);

    expect(
      repository.operationalHours.specialDates.map(({ date }) => date)
    ).toEqual(['2027-08-17']);
    expect(
      screen.queryByRole('textbox', { name: 'Special date 2 date' })
    ).toBeNull();
  });

  it('explains invalid hours instead of saving', async () => {
    const { user } = await renderHandler();

    await replaceText(user, 'Tuesday closes', '02:00');
    await save(user);

    expect(screen.getByText('Must be after the opening time')).toBeTruthy();
    expect(mockToastShow).not.toHaveBeenCalled();
  });

  it('keeps the edits when saving fails', async () => {
    const { repository, user } = await renderHandler();
    repository.setShouldFail(true);

    await replaceText(user, 'Tuesday opens', '08:30');
    await save(user);

    expect(screen.getByText('Failed to save. Please try again.')).toBeTruthy();
    expect(
      screen.getByRole('textbox', { name: 'Tuesday opens' })
    ).toHaveProperty('value', '08:30');
  });

  it('recovers from a failed fetch on retry', async () => {
    const { repository, user } = await renderHandler({ shouldFail: true });
    repository.setShouldFail(false);

    await user.click(screen.getByRole('button', { name: 'Retry' }));
    await flush();

    expect(screen.getByText('Weekly hours')).toBeTruthy();
  });

  it('is read-only without the update permission', async () => {
    await renderHandler({ permissions: ['operational_hours.view'] });

    ['Save', 'Add special date', 'Remove special date 1'].forEach((name) =>
      expect(screen.queryByRole('button', { name })).toBeNull()
    );
    expect(
      screen.getByRole('textbox', { name: 'Tuesday opens' })
    ).toHaveProperty('disabled', true);
    expect(
      screen
        .getByRole('combobox', { name: 'Timezone' })
        .getAttribute('aria-disabled')
    ).toBe('true');
    expect(screen.getByRole('switch', { name: 'Tuesday open' })).toHaveProperty(
      'disabled',
      true
    );
  });
});
