import { OperationalStatus } from '../domain/entities/OperationalHours';

const weekdayNames = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
];

const monthNames = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const toUtcMidnight = (date: string) => new Date(`${date}T00:00:00Z`);

const getDayLabel = (date: string, currentDate: string): string => {
  const day = toUtcMidnight(date);
  const daysAhead =
    (day.getTime() - toUtcMidnight(currentDate).getTime()) / MS_PER_DAY;
  if (daysAhead === 0) return 'hari ini';
  if (daysAhead === 1) return 'besok';
  return `${weekdayNames[day.getUTCDay()]}, ${day.getUTCDate()} ${
    monthNames[day.getUTCMonth()]
  }`;
};

export const getNextOpeningLabel = ({
  currentDate,
  nextOpening,
}: Pick<OperationalStatus, 'currentDate' | 'nextOpening'>): string | null =>
  nextOpening
    ? `${getDayLabel(nextOpening.date, currentDate)} pukul ${nextOpening.time}`
    : null;
