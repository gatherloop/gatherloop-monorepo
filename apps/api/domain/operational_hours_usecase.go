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
	now := time.Now()
	schedule, err := usecase.operationalHoursRepoPort.GetOperationalSchedule(ctx, ToOperationalDate(now))
	if err != nil {
		return OperationalSchedule{}, OperationalStatus{}, err
	}
	return schedule, schedule.StatusAt(now), nil
}

func (usecase OperationalHoursUsecase) UpdateOperationalHours(ctx context.Context, schedule OperationalSchedule) (OperationalSchedule, OperationalStatus, *Error) {
	now := time.Now()
	today := ToOperationalDate(now)
	normalized, err := schedule.Normalize(today)
	if err != nil {
		return OperationalSchedule{}, OperationalStatus{}, err
	}

	var updated OperationalSchedule
	err = usecase.operationalHoursRepoPort.BeginTransaction(ctx, func(ctxWithTx context.Context) *Error {
		if err := usecase.operationalHoursRepoPort.ReplaceOperationalSchedule(ctxWithTx, normalized); err != nil {
			return err
		}
		var err *Error
		updated, err = usecase.operationalHoursRepoPort.GetOperationalSchedule(ctxWithTx, today)
		return err
	})
	if err != nil {
		return OperationalSchedule{}, OperationalStatus{}, err
	}
	return updated, updated.StatusAt(now), nil
}
