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

func TestOperationalHoursUsecase_GetOperationalHours(t *testing.T) {
	repo := mock.NewMockOperationalHoursRepoPort(gomock.NewController(t))
	schedule := domain.OperationalSchedule{Timezone: jakarta, WeeklyHours: everyWeekday(openAllDay), SpecialDates: []domain.SpecialDate{}}
	repo.EXPECT().GetOperationalSchedule(gomock.Any()).Return(schedule, nil)

	result, status, err := domain.NewOperationalHoursUsecase(repo).GetOperationalHours(context.Background())

	assert.Nil(t, err)
	assert.Equal(t, schedule, result)
	assert.True(t, status.IsOpen)
}

func TestOperationalHoursUsecase_GetOperationalHours_SurfacesRepositoryFailure(t *testing.T) {
	repo := mock.NewMockOperationalHoursRepoPort(gomock.NewController(t))
	failure := &domain.Error{Type: domain.InternalServerError}
	repo.EXPECT().GetOperationalSchedule(gomock.Any()).Return(domain.OperationalSchedule{}, failure)

	_, _, err := domain.NewOperationalHoursUsecase(repo).GetOperationalHours(context.Background())

	assert.Equal(t, failure, err)
}

func TestOperationalHoursUsecase_UpdateOperationalHours(t *testing.T) {
	newRepo := func(t *testing.T) *mock.MockOperationalHoursRepoPort {
		repo := mock.NewMockOperationalHoursRepoPort(gomock.NewController(t))
		repo.EXPECT().BeginTransaction(gomock.Any(), gomock.Any()).DoAndReturn(
			func(ctx context.Context, callback func(context.Context) *domain.Error) *domain.Error {
				return callback(ctx)
			},
		).AnyTimes()
		return repo
	}
	schedule := domain.OperationalSchedule{Timezone: jakarta, WeeklyHours: everyWeekday(closedDay), SpecialDates: []domain.SpecialDate{}}

	t.Run("replaces the schedule and returns the stored one", func(t *testing.T) {
		repo := newRepo(t)
		repo.EXPECT().ReplaceOperationalSchedule(gomock.Any(), schedule).Return(nil)
		repo.EXPECT().GetOperationalSchedule(gomock.Any()).Return(schedule, nil)

		updated, status, err := domain.NewOperationalHoursUsecase(repo).UpdateOperationalHours(context.Background(), schedule)

		assert.Nil(t, err)
		assert.Equal(t, schedule, updated)
		assert.False(t, status.IsOpen)
	})

	t.Run("stores nothing when the schedule is invalid", func(t *testing.T) {
		_, _, err := domain.NewOperationalHoursUsecase(newRepo(t)).UpdateOperationalHours(context.Background(), domain.OperationalSchedule{Timezone: jakarta})

		assert.Equal(t, domain.BadRequest, err.Type)
	})

	t.Run("stores nothing when the timezone is unknown", func(t *testing.T) {
		unknown := schedule
		unknown.Timezone = "Asia/Atlantis"

		_, _, err := domain.NewOperationalHoursUsecase(newRepo(t)).UpdateOperationalHours(context.Background(), unknown)

		assert.Equal(t, domain.BadRequest, err.Type)
	})

	t.Run("keeps the stored timezone when none is given", func(t *testing.T) {
		repo := newRepo(t)
		stored := schedule
		stored.Timezone = "Asia/Jayapura"
		withoutTimezone := schedule
		withoutTimezone.Timezone = ""
		repo.EXPECT().GetOperationalSchedule(gomock.Any()).Return(stored, nil).Times(2)
		repo.EXPECT().ReplaceOperationalSchedule(gomock.Any(), stored).Return(nil)

		updated, _, err := domain.NewOperationalHoursUsecase(repo).UpdateOperationalHours(context.Background(), withoutTimezone)

		assert.Nil(t, err)
		assert.Equal(t, "Asia/Jayapura", updated.Timezone)
	})

	t.Run("drops past dates using the new timezone", func(t *testing.T) {
		for _, timezone := range []string{"Etc/GMT+12", "Pacific/Kiritimati"} {
			repo := newRepo(t)
			yesterday, today := yesterdayAndTodayIn(t, timezone)
			requested := schedule
			requested.Timezone = timezone
			requested.SpecialDates = []domain.SpecialDate{yesterday, today}
			expected := requested
			expected.SpecialDates = []domain.SpecialDate{today}
			repo.EXPECT().ReplaceOperationalSchedule(gomock.Any(), expected).Return(nil)
			repo.EXPECT().GetOperationalSchedule(gomock.Any()).Return(expected, nil)

			_, _, err := domain.NewOperationalHoursUsecase(repo).UpdateOperationalHours(context.Background(), requested)

			assert.Nil(t, err)
		}
	})

	t.Run("surfaces a failed replacement", func(t *testing.T) {
		repo := newRepo(t)
		failure := &domain.Error{Type: domain.InternalServerError}
		repo.EXPECT().ReplaceOperationalSchedule(gomock.Any(), gomock.Any()).Return(failure)

		_, _, err := domain.NewOperationalHoursUsecase(repo).UpdateOperationalHours(context.Background(), schedule)

		assert.Equal(t, failure, err)
	})
}

func yesterdayAndTodayIn(t *testing.T, timezone string) (domain.SpecialDate, domain.SpecialDate) {
	location, err := time.LoadLocation(timezone)
	assert.NoError(t, err)
	now := time.Now().In(location)
	return domain.SpecialDate{Date: domain.ToOperationalDate(now.AddDate(0, 0, -1)), DayHours: closedDay},
		domain.SpecialDate{Date: domain.ToOperationalDate(now), DayHours: closedDay}
}

func TestOperationalHoursUsecase_GetOperationalHours_HidesPastDatesInTheCafeTimezone(t *testing.T) {
	for _, timezone := range []string{"Etc/GMT+12", "Pacific/Kiritimati"} {
		yesterday, today := yesterdayAndTodayIn(t, timezone)
		repo := mock.NewMockOperationalHoursRepoPort(gomock.NewController(t))
		repo.EXPECT().GetOperationalSchedule(gomock.Any()).Return(domain.OperationalSchedule{
			Timezone:     timezone,
			WeeklyHours:  everyWeekday(openAllDay),
			SpecialDates: []domain.SpecialDate{yesterday, today},
		}, nil)

		result, status, err := domain.NewOperationalHoursUsecase(repo).GetOperationalHours(context.Background())

		assert.Nil(t, err)
		assert.Equal(t, []domain.SpecialDate{today}, result.SpecialDates)
		assert.Equal(t, today.Date, status.CurrentDate)
	}
}
