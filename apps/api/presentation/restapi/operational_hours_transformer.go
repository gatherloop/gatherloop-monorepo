package restapi

import (
	"apps/api/domain"
	"encoding/json"
	apiContract "libs/api-contract"
	"net/http"
	"time"
)

func GetOperationalHoursRequest(r *http.Request) (apiContract.OperationalHoursRequest, error) {
	var request apiContract.OperationalHoursRequest
	err := json.NewDecoder(r.Body).Decode(&request)
	return request, err
}

func ToApiOperationalStatus(status domain.OperationalStatus) apiContract.OperationalStatus {
	var nextOpening *apiContract.OperationalOpening
	if status.NextOpening != nil {
		nextOpening = &apiContract.OperationalOpening{Date: status.NextOpening.Date, Time: status.NextOpening.Time}
	}

	return apiContract.OperationalStatus{
		IsOpen:      status.IsOpen,
		CurrentDate: status.CurrentDate,
		CurrentTime: status.CurrentTime,
		CloseTime:   status.CloseTime,
		NextOpening: nextOpening,
	}
}

func ToApiOperationalHours(schedule domain.OperationalSchedule, status domain.OperationalStatus) apiContract.OperationalHours {
	weeklyHours := []apiContract.OperationalWeeklyHours{}
	for _, hours := range schedule.WeeklyHours {
		weeklyHours = append(weeklyHours, apiContract.OperationalWeeklyHours{
			Weekday:   int32(hours.Weekday),
			IsClosed:  hours.IsClosed,
			OpenTime:  hours.OpenTime,
			CloseTime: hours.CloseTime,
		})
	}

	specialDates := []apiContract.OperationalSpecialDate{}
	for _, specialDate := range schedule.SpecialDates {
		specialDates = append(specialDates, apiContract.OperationalSpecialDate{
			Date:      specialDate.Date,
			IsClosed:  specialDate.IsClosed,
			OpenTime:  specialDate.OpenTime,
			CloseTime: specialDate.CloseTime,
			Note:      specialDate.Note,
		})
	}

	return apiContract.OperationalHours{
		Timezone:     schedule.Timezone,
		WeeklyHours:  weeklyHours,
		SpecialDates: specialDates,
		Status:       ToApiOperationalStatus(status),
	}
}

func ToOperationalSchedule(request apiContract.OperationalHoursRequest) domain.OperationalSchedule {
	weeklyHours := []domain.WeeklyHours{}
	for _, hours := range request.WeeklyHours {
		weeklyHours = append(weeklyHours, domain.WeeklyHours{
			Weekday:  time.Weekday(hours.Weekday),
			DayHours: domain.DayHours{IsClosed: hours.IsClosed, OpenTime: hours.OpenTime, CloseTime: hours.CloseTime},
		})
	}

	specialDates := []domain.SpecialDate{}
	for _, specialDate := range request.SpecialDates {
		specialDates = append(specialDates, domain.SpecialDate{
			Date:     specialDate.Date,
			Note:     specialDate.Note,
			DayHours: domain.DayHours{IsClosed: specialDate.IsClosed, OpenTime: specialDate.OpenTime, CloseTime: specialDate.CloseTime},
		})
	}

	return domain.OperationalSchedule{Timezone: request.GetTimezone(), WeeklyHours: weeklyHours, SpecialDates: specialDates}
}
