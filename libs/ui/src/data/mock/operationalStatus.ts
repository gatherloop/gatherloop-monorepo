import { OperationalStatus } from '../../domain/entities';
import { OperationalStatusRepository } from '../../domain/repositories/operationalStatus';

export const openOperationalStatus: OperationalStatus = {
  isOpen: true,
  currentDate: '2027-01-01',
  currentTime: '12:00',
  closeTime: '22:00',
  nextOpening: null,
};

export const closedOperationalStatus: OperationalStatus = {
  isOpen: false,
  currentDate: '2027-01-01',
  currentTime: '22:30',
  closeTime: null,
  nextOpening: { date: '2027-01-02', time: '10:00' },
};

export class MockOperationalStatusRepository
  implements OperationalStatusRepository
{
  status: OperationalStatus = openOperationalStatus;

  private shouldFail = false;

  setShouldFail(value: boolean) {
    this.shouldFail = value;
  }

  async fetchOperationalStatus(): Promise<OperationalStatus> {
    if (this.shouldFail) throw new Error('Failed to fetch operational status');
    return this.status;
  }

  reset() {
    this.status = openOperationalStatus;
    this.shouldFail = false;
  }
}
