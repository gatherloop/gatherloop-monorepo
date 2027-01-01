package domain_test

import (
	"apps/api/data/mock"
	"apps/api/domain"
	"context"
	"testing"

	"github.com/stretchr/testify/assert"
	"go.uber.org/mock/gomock"
)

func TestOperationalHoursUsecase_GetOperationalHours(t *testing.T) {
	repo := mock.NewMockOperationalHoursRepoPort(gomock.NewController(t))
	schedule := domain.OperationalSchedule{WeeklyHours: everyWeekday(openAllDay)}
	repo.EXPECT().GetOperationalSchedule(gomock.Any(), gomock.Any()).Return(schedule, nil)

	result, status, err := domain.NewOperationalHoursUsecase(repo).GetOperationalHours(context.Background())

	assert.Nil(t, err)
	assert.Equal(t, schedule, result)
	assert.True(t, status.IsOpen)
}

func TestOperationalHoursUsecase_GetOperationalHours_SurfacesRepositoryFailure(t *testing.T) {
	repo := mock.NewMockOperationalHoursRepoPort(gomock.NewController(t))
	failure := &domain.Error{Type: domain.InternalServerError}
	repo.EXPECT().GetOperationalSchedule(gomock.Any(), gomock.Any()).Return(domain.OperationalSchedule{}, failure)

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
	schedule := domain.OperationalSchedule{WeeklyHours: everyWeekday(closedDay), SpecialDates: []domain.SpecialDate{}}

	t.Run("replaces the schedule and returns the stored one", func(t *testing.T) {
		repo := newRepo(t)
		repo.EXPECT().ReplaceOperationalSchedule(gomock.Any(), schedule).Return(nil)
		repo.EXPECT().GetOperationalSchedule(gomock.Any(), gomock.Any()).Return(schedule, nil)

		updated, status, err := domain.NewOperationalHoursUsecase(repo).UpdateOperationalHours(context.Background(), schedule)

		assert.Nil(t, err)
		assert.Equal(t, schedule, updated)
		assert.False(t, status.IsOpen)
	})

	t.Run("stores nothing when the schedule is invalid", func(t *testing.T) {
		_, _, err := domain.NewOperationalHoursUsecase(newRepo(t)).UpdateOperationalHours(context.Background(), domain.OperationalSchedule{})

		assert.Equal(t, domain.BadRequest, err.Type)
	})

	t.Run("surfaces a failed replacement", func(t *testing.T) {
		repo := newRepo(t)
		failure := &domain.Error{Type: domain.InternalServerError}
		repo.EXPECT().ReplaceOperationalSchedule(gomock.Any(), gomock.Any()).Return(failure)

		_, _, err := domain.NewOperationalHoursUsecase(repo).UpdateOperationalHours(context.Background(), schedule)

		assert.Equal(t, failure, err)
	})
}
