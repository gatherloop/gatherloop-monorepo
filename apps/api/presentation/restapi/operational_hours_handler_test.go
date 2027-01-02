package restapi_test

import (
	"apps/api/data/mock"
	"apps/api/domain"
	"apps/api/presentation/restapi"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"go.uber.org/mock/gomock"
)

func scheduleForEveryWeekday(hours domain.DayHours) domain.OperationalSchedule {
	schedule := domain.OperationalSchedule{Timezone: "Asia/Jakarta", WeeklyHours: []domain.WeeklyHours{}, SpecialDates: []domain.SpecialDate{}}
	for weekday := time.Sunday; weekday <= time.Saturday; weekday++ {
		schedule.WeeklyHours = append(schedule.WeeklyHours, domain.WeeklyHours{Weekday: weekday, DayHours: hours})
	}
	return schedule
}

func TestOperationalHoursHandler(t *testing.T) {
	openAllDay := scheduleForEveryWeekday(domain.DayHours{OpenTime: "00:00", CloseTime: "24:00"})
	repo := mock.NewMockOperationalHoursRepoPort(gomock.NewController(t))
	repo.EXPECT().BeginTransaction(gomock.Any(), gomock.Any()).DoAndReturn(runInTransaction).AnyTimes()
	repo.EXPECT().GetOperationalSchedule(gomock.Any()).Return(openAllDay, nil).AnyTimes()
	repo.EXPECT().ReplaceOperationalSchedule(gomock.Any(), openAllDay).Return(nil).AnyTimes()
	usecase := domain.NewOperationalHoursUsecase(repo)
	handler := restapi.NewOperationalHoursHandler(usecase)
	publicHandler := restapi.NewPublicHandler(domain.ProductUsecase{}, domain.CategoryUsecase{}, domain.VariantUsecase{}, domain.TableUsecase{}, usecase)

	rows := []string{}
	for weekday := 0; weekday < 7; weekday++ {
		rows = append(rows, fmt.Sprintf(`{"weekday":%d,"isClosed":false,"openTime":"00:00","closeTime":"24:00"}`, weekday))
	}
	body := fmt.Sprintf(`{"weeklyHours":[%s],"specialDates":[]}`, strings.Join(rows, ","))

	withTimezone := func(timezone string) string {
		return fmt.Sprintf(`{"timezone":"%s","weeklyHours":[%s],"specialDates":[]}`, timezone, strings.Join(rows, ","))
	}

	tests := []struct {
		name    string
		handle  http.HandlerFunc
		body    string
		status  int
		snippet string
	}{
		{"find", handler.GetOperationalHours, "", http.StatusOK, `"closeTime":"24:00"`},
		{"find includes the timezone", handler.GetOperationalHours, "", http.StatusOK, `"timezone":"Asia/Jakarta"`},
		{"update", handler.UpdateOperationalHours, body, http.StatusOK, `"isOpen":true`},
		{"update with a timezone", handler.UpdateOperationalHours, withTimezone("Asia/Jakarta"), http.StatusOK, `"timezone":"Asia/Jakarta"`},
		{"update with an unknown timezone", handler.UpdateOperationalHours, withTimezone("Asia/Atlantis"), http.StatusBadRequest, "timezone"},
		{"update with missing weekdays", handler.UpdateOperationalHours, `{"weeklyHours":[],"specialDates":[]}`, http.StatusBadRequest, "weekday"},
		{"update with malformed body", handler.UpdateOperationalHours, `{`, http.StatusBadRequest, ""},
		{"public status", publicHandler.GetOperationalStatus, "", http.StatusOK, `"isOpen":true`},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			w := httptest.NewRecorder()

			tt.handle(w, httptest.NewRequest(http.MethodPut, "/operational-hours", strings.NewReader(tt.body)))

			assert.Equal(t, tt.status, w.Code)
			assert.Contains(t, w.Body.String(), tt.snippet)
		})
	}
}

func TestPublicHandler_GetOperationalStatus_HidesTheSchedule(t *testing.T) {
	repo := mock.NewMockOperationalHoursRepoPort(gomock.NewController(t))
	schedule := scheduleForEveryWeekday(domain.DayHours{IsClosed: true, OpenTime: "00:00", CloseTime: "24:00"})
	schedule.SpecialDates = []domain.SpecialDate{{Date: "2999-01-01", Note: "staff only"}}
	repo.EXPECT().GetOperationalSchedule(gomock.Any()).Return(schedule, nil)
	handler := restapi.NewPublicHandler(domain.ProductUsecase{}, domain.CategoryUsecase{}, domain.VariantUsecase{}, domain.TableUsecase{}, domain.NewOperationalHoursUsecase(repo))
	w := httptest.NewRecorder()

	handler.GetOperationalStatus(w, httptest.NewRequest(http.MethodGet, "/public/operational-hours/status", nil))

	assert.Contains(t, w.Body.String(), `"isOpen":false`)
	assert.NotContains(t, w.Body.String(), "staff only")
}
