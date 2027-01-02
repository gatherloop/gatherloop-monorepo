import { OperationalHours, OperationalHoursForm } from '../../domain/entities';
import { OperationalHoursRepository } from '../../domain/repositories/operationalHours';

const createInitialOperationalHours = (): OperationalHours => ({
  timezone: 'Asia/Jakarta',
  weeklyHours: [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
    weekday,
    isClosed: weekday === 1,
    openTime: '10:00',
    closeTime: '22:00',
  })),
  specialDates: [
    {
      date: '2027-03-10',
      note: 'Lebaran',
      isClosed: true,
      openTime: '00:00',
      closeTime: '24:00',
    },
  ],
  status: {
    isOpen: true,
    currentDate: '2027-01-01',
    currentTime: '12:00',
    closeTime: '22:00',
    nextOpening: null,
  },
});

export class MockOperationalHoursRepository
  implements OperationalHoursRepository
{
  operationalHours = createInitialOperationalHours();

  private shouldFail = false;

  setShouldFail(value: boolean) {
    this.shouldFail = value;
  }

  async fetchOperationalHours(): Promise<OperationalHours> {
    if (this.shouldFail) throw new Error('Failed to fetch operational hours');
    return this.operationalHours;
  }

  async updateOperationalHours({
    timezone,
    weeklyHours,
    specialDates,
  }: OperationalHoursForm): Promise<OperationalHours> {
    if (this.shouldFail) throw new Error('Failed to update operational hours');
    const { status } = this.operationalHours;
    this.operationalHours = {
      timezone,
      weeklyHours,
      specialDates: specialDates.filter(
        ({ date }) => date >= status.currentDate
      ),
      status,
    };
    return this.operationalHours;
  }

  reset() {
    this.operationalHours = createInitialOperationalHours();
    this.shouldFail = false;
  }
}
