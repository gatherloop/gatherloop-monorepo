import { z } from 'zod';

export type DayHours = {
  isClosed: boolean;
  openTime: string;
  closeTime: string;
};

export type WeeklyHours = DayHours & { weekday: number };

export type SpecialDate = DayHours & { date: string; note: string };

export type OperationalStatus = {
  isOpen: boolean;
  currentDate: string;
  currentTime: string;
  closeTime: string | null;
  nextOpening: { date: string; time: string } | null;
};

export type OperationalHours = {
  timezone: string;
  weeklyHours: WeeklyHours[];
  specialDates: SpecialDate[];
  status: OperationalStatus;
};

export type OperationalHoursForm = {
  timezone: string;
  weeklyHours: WeeklyHours[];
  specialDates: SpecialDate[];
};

const OPEN_TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const CLOSE_TIME_PATTERN = /^(([01]\d|2[0-3]):[0-5]\d|24:00)$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DAYS_PER_WEEK = 7;

const isCalendarDate = (date: string): boolean => {
  if (!DATE_PATTERN.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date
  );
};

const addDayHoursIssues = (
  { isClosed, openTime, closeTime }: DayHours,
  ctx: z.RefinementCtx
) => {
  if (isClosed) return;
  const isOpenTimeValid = OPEN_TIME_PATTERN.test(openTime);
  const isCloseTimeValid = CLOSE_TIME_PATTERN.test(closeTime);
  if (!isOpenTimeValid) {
    ctx.addIssue({
      code: 'custom',
      path: ['openTime'],
      message: 'Use HH:MM, for example 09:00',
    });
  }
  if (!isCloseTimeValid) {
    ctx.addIssue({
      code: 'custom',
      path: ['closeTime'],
      message: 'Use HH:MM, for example 22:00',
    });
  }
  if (isOpenTimeValid && isCloseTimeValid && openTime >= closeTime) {
    ctx.addIssue({
      code: 'custom',
      path: ['closeTime'],
      message: 'Must be after the opening time',
    });
  }
};

const dayHoursShape = {
  isClosed: z.boolean(),
  openTime: z.string(),
  closeTime: z.string(),
};

export const operationalHoursFormSchema = z.object({
  timezone: z.string().min(1, 'Choose a timezone'),
  weeklyHours: z
    .array(
      z
        .object({ weekday: z.number(), ...dayHoursShape })
        .superRefine(addDayHoursIssues)
    )
    .length(DAYS_PER_WEEK),
  specialDates: z
    .array(
      z
        .object({
          date: z
            .string()
            .refine(isCalendarDate, 'Use YYYY-MM-DD, for example 2027-08-17'),
          note: z.string().max(255, 'Use at most 255 characters'),
          ...dayHoursShape,
        })
        .superRefine(addDayHoursIssues)
    )
    .superRefine((specialDates, ctx) => {
      specialDates.forEach(({ date }, index) => {
        const isRepeated =
          specialDates.findIndex((other) => other.date === date) < index;
        if (isRepeated && date !== '') {
          ctx.addIssue({
            code: 'custom',
            path: [index, 'date'],
            message: 'This date is already listed',
          });
        }
      });
    }),
}) satisfies z.ZodType<OperationalHoursForm>;

const mondayFirstPosition = (weekday: number) =>
  (weekday + DAYS_PER_WEEK - 1) % DAYS_PER_WEEK;

export const toOperationalHoursForm = (
  operationalHours: OperationalHours | null
): OperationalHoursForm => ({
  timezone: operationalHours?.timezone ?? '',
  weeklyHours: [...(operationalHours?.weeklyHours ?? [])].sort(
    (a, b) => mondayFirstPosition(a.weekday) - mondayFirstPosition(b.weekday)
  ),
  specialDates: operationalHours?.specialDates ?? [],
});
