//go:generate mockgen -source=operational_hours_port.go -destination=../data/mock/operational_hours_port.go -package=mock

package domain

import "context"

type OperationalHoursRepoPort interface {
	BeginTransaction(ctx context.Context, callback func(ctxWithTx context.Context) *Error) *Error
	GetOperationalSchedule(ctx context.Context, fromDate string) (OperationalSchedule, *Error)
	ReplaceOperationalSchedule(ctx context.Context, schedule OperationalSchedule) *Error
}
