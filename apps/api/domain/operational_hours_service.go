package domain

import (
	"context"
	"time"
)

type OperationalHoursService struct {
	operationalHoursRepoPort OperationalHoursRepoPort
}

func NewOperationalHoursService(operationalHoursRepoPort OperationalHoursRepoPort) OperationalHoursService {
	return OperationalHoursService{operationalHoursRepoPort: operationalHoursRepoPort}
}

func (service OperationalHoursService) EnsureOpen(ctx context.Context, now time.Time) *Error {
	schedule, err := service.operationalHoursRepoPort.GetOperationalSchedule(ctx, ToOperationalDate(now))
	if err != nil {
		return err
	}
	if !schedule.StatusAt(now).IsOpen {
		return &Error{
			Type:    BadRequest,
			Message: "checkout is closed outside operational hours",
			Reason:  ErrorReasonOutsideOperationalHours,
		}
	}
	return nil
}
