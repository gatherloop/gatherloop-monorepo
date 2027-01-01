package domain_test

import (
	"apps/api/data/mock"
	"apps/api/domain"
	"context"
	"testing"

	"github.com/stretchr/testify/assert"
	"go.uber.org/mock/gomock"
)

func TestOperationalHoursService_EnsureOpen(t *testing.T) {
	failure := &domain.Error{Type: domain.InternalServerError, Message: "database is down"}
	tests := []struct {
		name     string
		hour     int
		repoErr  *domain.Error
		expected *domain.Error
	}{
		{"passes while open", 12, nil, nil},
		{"rejects once closed", 22, nil, &domain.Error{Type: domain.BadRequest, Message: "checkout is closed outside operational hours", Reason: domain.ErrorReasonOutsideOperationalHours}},
		{"surfaces a repository failure", 12, failure, failure},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			repo := mock.NewMockOperationalHoursRepoPort(gomock.NewController(t))
			repo.EXPECT().GetOperationalSchedule(gomock.Any(), "2027-01-01").Return(scheduleWithClosedWeekdays(), tt.repoErr)

			err := domain.NewOperationalHoursService(repo).EnsureOpen(context.Background(), fridayAt(tt.hour, 0))

			assert.Equal(t, tt.expected, err)
		})
	}
}
