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
	schedule, err := service.operationalHoursRepoPort.GetOperationalSchedule(ctx)
	if err != nil {
		return err
	}
	localNow, err := schedule.ToLocalTime(now)
	if err != nil {
		return err
	}
	if !schedule.StatusAt(localNow).IsOpen {
		return &Error{
			Type:    BadRequest,
			Message: "checkout is closed outside operational hours",
			Reason:  ErrorReasonOutsideOperationalHours,
		}
	}
	return nil
}
