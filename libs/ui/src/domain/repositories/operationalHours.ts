import { OperationalHours, OperationalHoursForm } from '../entities';

export interface OperationalHoursRepository {
  fetchOperationalHours: () => Promise<OperationalHours>;

  updateOperationalHours: (
    formValues: OperationalHoursForm
  ) => Promise<OperationalHours>;
}
