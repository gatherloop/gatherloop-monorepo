package domain_test

import (
	"apps/api/data/mock"
	"apps/api/domain"
	"context"
	"testing"
	"time"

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
			repo.EXPECT().GetOperationalSchedule(gomock.Any()).Return(scheduleWithClosedWeekdays(), tt.repoErr)

			err := domain.NewOperationalHoursService(repo).EnsureOpen(context.Background(), jakartaFridayAt(t, tt.hour))

			assert.Equal(t, tt.expected, err)
		})
	}
}

func jakartaFridayAt(t *testing.T, hour int) time.Time {
	location, err := time.LoadLocation(jakarta)
	assert.NoError(t, err)
	return time.Date(2027, time.January, 1, hour, 0, 0, 0, location)
}

func TestOperationalHoursService_EnsureOpen_UsesTheCafeTimezoneOnAUtcHost(t *testing.T) {
	openOnlyOnFriday := everyWeekday(closedDay)
	openOnlyOnFriday[time.Friday].DayHours = domain.DayHours{OpenTime: "06:00", CloseTime: "22:00"}

	tests := []struct {
		name     string
		timezone string
		now      time.Time
		isOpen   bool
	}{
		{"06:00 on Friday in Jakarta", jakarta, time.Date(2026, time.December, 31, 23, 0, 0, 0, time.UTC), true},
		{"22:00 on Friday in Jakarta", jakarta, time.Date(2027, time.January, 1, 15, 0, 0, 0, time.UTC), false},
		{"21:00 on Friday in Jakarta", jakarta, time.Date(2027, time.January, 1, 14, 0, 0, 0, time.UTC), true},
		{"23:00 on Friday in Jayapura at the same moment", "Asia/Jayapura", time.Date(2027, time.January, 1, 14, 0, 0, 0, time.UTC), false},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			repo := mock.NewMockOperationalHoursRepoPort(gomock.NewController(t))
			repo.EXPECT().GetOperationalSchedule(gomock.Any()).Return(domain.OperationalSchedule{Timezone: tt.timezone, WeeklyHours: openOnlyOnFriday}, nil)

			err := domain.NewOperationalHoursService(repo).EnsureOpen(context.Background(), tt.now)

			assert.Equal(t, tt.isOpen, err == nil)
		})
	}
}
