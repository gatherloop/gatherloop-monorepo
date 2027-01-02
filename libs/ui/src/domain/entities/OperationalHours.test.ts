import {
  OperationalHoursForm,
  operationalHoursFormSchema,
  toOperationalHoursForm,
} from './OperationalHours';

const openDay = { isClosed: false, openTime: '10:00', closeTime: '22:00' };

const createForm = (
  override: Partial<OperationalHoursForm> = {}
): OperationalHoursForm => ({
  timezone: 'Asia/Jakarta',
  weeklyHours: [1, 2, 3, 4, 5, 6, 0].map((weekday) => ({
    weekday,
    ...openDay,
  })),
  specialDates: [],
  ...override,
});

const withMonday = (hours: Partial<typeof openDay>) => {
  const form = createForm();
  form.weeklyHours[0] = { ...form.weeklyHours[0], ...hours };
  return form;
};

const withSpecialDates = (...dates: string[]) =>
  createForm({
    specialDates: dates.map((date) => ({ date, note: '', ...openDay })),
  });

const getIssues = (form: OperationalHoursForm) =>
  operationalHoursFormSchema
    .safeParse(form)
    .error?.issues.map(({ path }) => path.join('.')) ?? [];

describe('operationalHoursFormSchema', () => {
  it.each([
    ['regular hours', createForm()],
    ['a day open until midnight', withMonday({ closeTime: '24:00' })],
    [
      'a closed day whatever its times',
      withMonday({ isClosed: true, openTime: '', closeTime: 'x' }),
    ],
    ['distinct special dates', withSpecialDates('2027-08-17', '2028-02-29')],
  ])('accepts %s', (_name, form) => {
    expect(getIssues(form)).toEqual([]);
  });

  it.each([
    ['a missing timezone', createForm({ timezone: '' }), 'timezone'],
    [
      'an unpadded time',
      withMonday({ openTime: '9:00' }),
      'weeklyHours.0.openTime',
    ],
    [
      'opening at 24:00',
      withMonday({ openTime: '24:00' }),
      'weeklyHours.0.openTime',
    ],
    [
      'a time past the day',
      withMonday({ closeTime: '24:30' }),
      'weeklyHours.0.closeTime',
    ],
    [
      'closing past midnight',
      withMonday({ openTime: '16:00', closeTime: '02:00' }),
      'weeklyHours.0.closeTime',
    ],
    [
      'closing at opening',
      withMonday({ closeTime: '10:00' }),
      'weeklyHours.0.closeTime',
    ],
    ['an empty date', withSpecialDates(''), 'specialDates.0.date'],
    [
      'an impossible date',
      withSpecialDates('2027-02-30'),
      'specialDates.0.date',
    ],
    [
      'an impossible month',
      withSpecialDates('2027-13-01'),
      'specialDates.0.date',
    ],
    [
      'a repeated date',
      withSpecialDates('2027-08-17', '2027-08-17'),
      'specialDates.1.date',
    ],
  ])('rejects %s', (_name, form, path) => {
    expect(getIssues(form)).toEqual([path]);
  });
});

describe('toOperationalHoursForm', () => {
  it('keeps the timezone and lists Monday first and Sunday last', () => {
    const form = toOperationalHoursForm({
      timezone: 'Asia/Jayapura',
      weeklyHours: [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
        weekday,
        ...openDay,
      })),
      specialDates: [],
      status: {
        isOpen: true,
        currentDate: '2027-01-01',
        currentTime: '12:00',
        closeTime: '22:00',
        nextOpening: null,
      },
    });

    expect(form.timezone).toBe('Asia/Jayapura');
    expect(form.weeklyHours.map(({ weekday }) => weekday)).toEqual([
      1, 2, 3, 4, 5, 6, 0,
    ]);
  });
});
