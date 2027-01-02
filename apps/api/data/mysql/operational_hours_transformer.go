package mysql

import (
	"apps/api/domain"
	"time"
)

func ToOperationalScheduleDomain(dbSettings OperationalSettings, dbWeeklyHours []OperationalWeeklyHours, dbSpecialDates []OperationalSpecialDate) domain.OperationalSchedule {
	weeklyHours := []domain.WeeklyHours{}
	for _, row := range dbWeeklyHours {
		weeklyHours = append(weeklyHours, domain.WeeklyHours{
			Weekday:  time.Weekday(row.Weekday),
			DayHours: domain.DayHours{IsClosed: row.IsClosed, OpenTime: row.OpenTime, CloseTime: row.CloseTime},
		})
	}

	specialDates := []domain.SpecialDate{}
	for _, row := range dbSpecialDates {
		specialDates = append(specialDates, domain.SpecialDate{
			Date:     domain.ToOperationalDate(row.Date),
			Note:     row.Note,
			DayHours: domain.DayHours{IsClosed: row.IsClosed, OpenTime: row.OpenTime, CloseTime: row.CloseTime},
		})
	}

	return domain.OperationalSchedule{Timezone: dbSettings.Timezone, WeeklyHours: weeklyHours, SpecialDates: specialDates}
}

func ToOperationalWeeklyHoursDB(weeklyHours []domain.WeeklyHours) []OperationalWeeklyHours {
	rows := []OperationalWeeklyHours{}
	for _, hours := range weeklyHours {
		rows = append(rows, OperationalWeeklyHours{
			Weekday:   int(hours.Weekday),
			IsClosed:  hours.IsClosed,
			OpenTime:  hours.OpenTime,
			CloseTime: hours.CloseTime,
		})
	}
	return rows
}

func ToOperationalSpecialDatesDB(specialDates []domain.SpecialDate) ([]OperationalSpecialDate, error) {
	rows := []OperationalSpecialDate{}
	for _, specialDate := range specialDates {
		date, err := time.ParseInLocation(time.DateOnly, specialDate.Date, time.Local)
		if err != nil {
			return nil, err
		}
		rows = append(rows, OperationalSpecialDate{
			Date:      date,
			IsClosed:  specialDate.IsClosed,
			OpenTime:  specialDate.OpenTime,
			CloseTime: specialDate.CloseTime,
			Note:      specialDate.Note,
		})
	}
	return rows, nil
}
