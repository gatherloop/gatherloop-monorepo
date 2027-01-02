package domain

import (
	"context"
	"time"
)

type OperationalHoursUsecase struct {
	operationalHoursRepoPort OperationalHoursRepoPort
}

func NewOperationalHoursUsecase(operationalHoursRepoPort OperationalHoursRepoPort) OperationalHoursUsecase {
	return OperationalHoursUsecase{operationalHoursRepoPort: operationalHoursRepoPort}
}

func (usecase OperationalHoursUsecase) GetOperationalHours(ctx context.Context) (OperationalSchedule, OperationalStatus, *Error) {
	schedule, err := usecase.operationalHoursRepoPort.GetOperationalSchedule(ctx)
	if err != nil {
		return OperationalSchedule{}, OperationalStatus{}, err
	}
	localNow, err := schedule.ToLocalTime(time.Now())
	if err != nil {
		return OperationalSchedule{}, OperationalStatus{}, err
	}
	return schedule.WithoutDatesBefore(ToOperationalDate(localNow)), schedule.StatusAt(localNow), nil
}

func (usecase OperationalHoursUsecase) UpdateOperationalHours(ctx context.Context, schedule OperationalSchedule) (OperationalSchedule, OperationalStatus, *Error) {
	var updated OperationalSchedule
	var status OperationalStatus
	err := usecase.operationalHoursRepoPort.BeginTransaction(ctx, func(ctxWithTx context.Context) *Error {
		if schedule.Timezone == "" {
			current, err := usecase.operationalHoursRepoPort.GetOperationalSchedule(ctxWithTx)
			if err != nil {
				return err
			}
			schedule.Timezone = current.Timezone
		}

		localNow, err := schedule.ToLocalTime(time.Now())
		if err != nil {
			return err
		}
		normalized, err := schedule.Normalize(ToOperationalDate(localNow))
		if err != nil {
			return err
		}
		if err := usecase.operationalHoursRepoPort.ReplaceOperationalSchedule(ctxWithTx, normalized); err != nil {
			return err
		}

		updated, err = usecase.operationalHoursRepoPort.GetOperationalSchedule(ctxWithTx)
		if err != nil {
			return err
		}
		status = updated.StatusAt(localNow)
		return nil
	})
	if err != nil {
		return OperationalSchedule{}, OperationalStatus{}, err
	}
	return updated, status, nil
}
