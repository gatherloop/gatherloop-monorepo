// eslint-disable-next-line @nx/enforce-module-boundaries
import {
  OperationalHours as ApiOperationalHours,
  OperationalHoursRequest,
  OperationalStatus as ApiOperationalStatus,
} from '../../../../api-contract/src';
import {
  OperationalHours,
  OperationalHoursForm,
  OperationalStatus,
} from '../../domain/entities/OperationalHours';

export function toOperationalStatus(
  status: ApiOperationalStatus
): OperationalStatus {
  return {
    isOpen: status.isOpen,
    currentDate: status.currentDate,
    currentTime: status.currentTime,
    closeTime: status.closeTime ?? null,
    nextOpening: status.nextOpening ?? null,
  };
}

export function toOperationalHours(
  operationalHours: ApiOperationalHours
): OperationalHours {
  return {
    weeklyHours: operationalHours.weeklyHours,
    specialDates: operationalHours.specialDates,
    status: toOperationalStatus(operationalHours.status),
  };
}

export function toApiOperationalHours(
  form: OperationalHoursForm
): OperationalHoursRequest {
  return {
    weeklyHours: form.weeklyHours.map(
      ({ weekday, isClosed, openTime, closeTime }) => ({
        weekday,
        isClosed,
        openTime,
        closeTime,
      })
    ),
    specialDates: form.specialDates.map(
      ({ date, note, isClosed, openTime, closeTime }) => ({
        date,
        note,
        isClosed,
        openTime,
        closeTime,
      })
    ),
  };
}
