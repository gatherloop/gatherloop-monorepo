package domain_test

import (
	"apps/api/domain"
	"strings"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
)

const jakarta = "Asia/Jakarta"

var (
	openTenToTen = domain.DayHours{OpenTime: "10:00", CloseTime: "22:00"}
	openAllDay   = domain.DayHours{OpenTime: "00:00", CloseTime: "24:00"}
	closedDay    = domain.DayHours{IsClosed: true, OpenTime: "10:00", CloseTime: "22:00"}
)

func everyWeekday(hours domain.DayHours) []domain.WeeklyHours {
	weeklyHours := []domain.WeeklyHours{}
	for weekday := time.Sunday; weekday <= time.Saturday; weekday++ {
		weeklyHours = append(weeklyHours, domain.WeeklyHours{Weekday: weekday, DayHours: hours})
	}
	return weeklyHours
}

func scheduleWithClosedWeekdays(closed ...time.Weekday) domain.OperationalSchedule {
	weeklyHours := everyWeekday(openTenToTen)
	for _, weekday := range closed {
		weeklyHours[weekday].DayHours = closedDay
	}
	return domain.OperationalSchedule{Timezone: jakarta, WeeklyHours: weeklyHours}
}

func fridayAt(hour int, minute int) time.Time {
	return time.Date(2027, time.January, 1, hour, minute, 0, 0, time.Local)
}

func TestOperationalSchedule_StatusAt_IsOpen(t *testing.T) {
	daily := scheduleWithClosedWeekdays()
	withSpecialDate := func(schedule domain.OperationalSchedule, hours domain.DayHours) domain.OperationalSchedule {
		schedule.SpecialDates = []domain.SpecialDate{{Date: "2027-01-01", DayHours: hours}}
		return schedule
	}

	tests := []struct {
		name     string
		schedule domain.OperationalSchedule
		now      time.Time
		isOpen   bool
	}{
		{"a minute before opening", daily, fridayAt(9, 59), false},
		{"exactly at opening", daily, fridayAt(10, 0), true},
		{"a minute before closing", daily, fridayAt(21, 59), true},
		{"exactly at closing", daily, fridayAt(22, 0), false},
		{"on a closed weekday", scheduleWithClosedWeekdays(time.Friday), fridayAt(12, 0), false},
		{"at midnight when open all day", domain.OperationalSchedule{WeeklyHours: everyWeekday(openAllDay)}, fridayAt(0, 0), true},
		{"at 23:59 when open all day", domain.OperationalSchedule{WeeklyHours: everyWeekday(openAllDay)}, fridayAt(23, 59), true},
		{"special date closes an open weekday", withSpecialDate(daily, closedDay), fridayAt(12, 0), false},
		{"special date opens a closed weekday", withSpecialDate(scheduleWithClosedWeekdays(time.Friday), openTenToTen), fridayAt(12, 0), true},
		{"special date shortens the day", withSpecialDate(daily, domain.DayHours{OpenTime: "10:00", CloseTime: "12:00"}), fridayAt(12, 0), false},
		{"without any configured hours", domain.OperationalSchedule{}, fridayAt(12, 0), false},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			assert.Equal(t, tt.isOpen, tt.schedule.StatusAt(tt.now).IsOpen)
		})
	}
}

func TestOperationalSchedule_StatusAt_Details(t *testing.T) {
	status := scheduleWithClosedWeekdays().StatusAt(fridayAt(12, 5))

	assert.Equal(t, "2027-01-01", status.CurrentDate)
	assert.Equal(t, "12:05", status.CurrentTime)
	assert.Equal(t, "22:00", *status.CloseTime)
	assert.Nil(t, status.NextOpening)
}

func TestOperationalSchedule_StatusAt_NextOpening(t *testing.T) {
	onlySpecialDate := domain.OperationalSchedule{
		WeeklyHours:  everyWeekday(closedDay),
		SpecialDates: []domain.SpecialDate{{Date: "2027-03-01", DayHours: domain.DayHours{OpenTime: "08:00", CloseTime: "09:00"}}},
	}

	tests := []struct {
		name     string
		schedule domain.OperationalSchedule
		now      time.Time
		expected *domain.OperationalOpening
	}{
		{"later today", scheduleWithClosedWeekdays(), fridayAt(8, 0), &domain.OperationalOpening{Date: "2027-01-01", Time: "10:00"}},
		{"tomorrow after closing", scheduleWithClosedWeekdays(), fridayAt(23, 0), &domain.OperationalOpening{Date: "2027-01-02", Time: "10:00"}},
		{"after several closed days", scheduleWithClosedWeekdays(time.Friday, time.Saturday, time.Sunday), fridayAt(12, 0), &domain.OperationalOpening{Date: "2027-01-04", Time: "10:00"}},
		{"same weekday next week", scheduleWithClosedWeekdays(0, 1, 2, 3, 4, 6), fridayAt(23, 0), &domain.OperationalOpening{Date: "2027-01-08", Time: "10:00"}},
		{"only on a special date", onlySpecialDate, fridayAt(12, 0), &domain.OperationalOpening{Date: "2027-03-01", Time: "08:00"}},
		{"never", domain.OperationalSchedule{WeeklyHours: everyWeekday(closedDay)}, fridayAt(12, 0), nil},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			assert.Equal(t, tt.expected, tt.schedule.StatusAt(tt.now).NextOpening)
		})
	}
}

func TestOperationalSchedule_Normalize(t *testing.T) {
	schedule := scheduleWithClosedWeekdays()
	schedule.WeeklyHours[0].DayHours = domain.DayHours{IsClosed: true, OpenTime: "late", CloseTime: ""}
	schedule.SpecialDates = []domain.SpecialDate{
		{Date: "2026-12-31", DayHours: openTenToTen},
		{Date: "2027-01-01", Note: " New Year ", DayHours: closedDay},
	}

	normalized, err := schedule.Normalize("2027-01-01")

	assert.Nil(t, err)
	assert.Equal(t, domain.DayHours{IsClosed: true, OpenTime: "00:00", CloseTime: "24:00"}, normalized.WeeklyHours[0].DayHours)
	assert.Equal(t, []domain.SpecialDate{{Date: "2027-01-01", Note: "New Year", DayHours: closedDay}}, normalized.SpecialDates)
}

func TestOperationalSchedule_Normalize_Rejects(t *testing.T) {
	withMonday := func(hours domain.DayHours) domain.OperationalSchedule {
		schedule := scheduleWithClosedWeekdays()
		schedule.WeeklyHours[1].DayHours = hours
		return schedule
	}
	withSpecialDates := func(specialDates ...domain.SpecialDate) domain.OperationalSchedule {
		schedule := scheduleWithClosedWeekdays()
		schedule.SpecialDates = specialDates
		return schedule
	}
	repeatedWeekday := scheduleWithClosedWeekdays()
	repeatedWeekday.WeeklyHours[1].Weekday = time.Sunday
	unknownWeekday := scheduleWithClosedWeekdays()
	unknownWeekday.WeeklyHours[1].Weekday = 7

	tests := map[string]domain.OperationalSchedule{
		"a missing weekday":        {WeeklyHours: everyWeekday(openTenToTen)[:6]},
		"a repeated weekday":       repeatedWeekday,
		"an unknown weekday":       unknownWeekday,
		"a time without padding":   withMonday(domain.DayHours{OpenTime: "9:00", CloseTime: "22:00"}),
		"an hour past the day":     withMonday(domain.DayHours{OpenTime: "10:00", CloseTime: "24:30"}),
		"opening at 24:00":         withMonday(domain.DayHours{OpenTime: "24:00", CloseTime: "24:00"}),
		"closing before opening":   withMonday(domain.DayHours{OpenTime: "16:00", CloseTime: "02:00"}),
		"closing at opening":       withMonday(domain.DayHours{OpenTime: "10:00", CloseTime: "10:00"}),
		"an impossible date":       withSpecialDates(domain.SpecialDate{Date: "2027-02-30", DayHours: openTenToTen}),
		"a repeated date":          withSpecialDates(domain.SpecialDate{Date: "2027-02-01", DayHours: openTenToTen}, domain.SpecialDate{Date: "2027-02-01", DayHours: closedDay}),
		"invalid special hours":    withSpecialDates(domain.SpecialDate{Date: "2027-02-01"}),
		"a note that does not fit": withSpecialDates(domain.SpecialDate{Date: "2027-02-01", DayHours: openTenToTen, Note: strings.Repeat("a", 256)}),
	}
	for name, schedule := range tests {
		t.Run(name, func(t *testing.T) {
			_, err := schedule.Normalize("2027-01-01")
			if assert.NotNil(t, err) {
				assert.Equal(t, domain.BadRequest, err.Type)
			}
		})
	}
}

func TestOperationalSchedule_ToLocalTime(t *testing.T) {
	moment := time.Date(2026, time.December, 31, 23, 0, 0, 0, time.UTC)
	tests := []struct {
		timezone string
		date     string
		clock    string
	}{
		{"Asia/Jakarta", "2027-01-01", "06:00"},
		{"Asia/Jayapura", "2027-01-01", "08:00"},
		{"UTC", "2026-12-31", "23:00"},
	}
	for _, tt := range tests {
		t.Run(tt.timezone, func(t *testing.T) {
			local, err := domain.OperationalSchedule{Timezone: tt.timezone}.ToLocalTime(moment)

			assert.Nil(t, err)
			assert.Equal(t, tt.date, domain.ToOperationalDate(local))
			assert.Equal(t, tt.clock, local.Format("15:04"))
		})
	}

	for _, timezone := range []string{"", "Local", "Asia/Atlantis"} {
		t.Run("rejects "+timezone, func(t *testing.T) {
			_, err := domain.OperationalSchedule{Timezone: timezone}.ToLocalTime(moment)
			if assert.NotNil(t, err) {
				assert.Equal(t, domain.BadRequest, err.Type)
			}
		})
	}
}
