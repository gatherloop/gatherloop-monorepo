package domain

import (
	"fmt"
	"regexp"
	"strings"
	"time"
)

const (
	operationalDateLayout    = "2006-01-02"
	operationalTimeLayout    = "15:04"
	startOfDay               = "00:00"
	endOfDay                 = "24:00"
	daysPerWeek              = 7
	nextOpeningSearchDays    = 366
	maxSpecialDateNoteLength = 255
)

var operationalTimePattern = regexp.MustCompile(`^([01][0-9]|2[0-3]):[0-5][0-9]$`)

type DayHours struct {
	IsClosed  bool
	OpenTime  string
	CloseTime string
}

type WeeklyHours struct {
	Weekday time.Weekday
	DayHours
}

type SpecialDate struct {
	Date string
	Note string
	DayHours
}

type OperationalSchedule struct {
	Timezone     string
	WeeklyHours  []WeeklyHours
	SpecialDates []SpecialDate
}

type OperationalOpening struct {
	Date string
	Time string
}

type OperationalStatus struct {
	IsOpen      bool
	CurrentDate string
	CurrentTime string
	CloseTime   *string
	NextOpening *OperationalOpening
}

func ToOperationalDate(moment time.Time) string {
	return moment.Format(operationalDateLayout)
}

func (hours DayHours) isOpenAt(clock string) bool {
	return !hours.IsClosed && hours.OpenTime <= clock && clock < hours.CloseTime
}

func (hours DayHours) normalize() (DayHours, *Error) {
	isOpenTimeValid := operationalTimePattern.MatchString(hours.OpenTime)
	isCloseTimeValid := operationalTimePattern.MatchString(hours.CloseTime) || hours.CloseTime == endOfDay
	isRangeValid := isOpenTimeValid && isCloseTimeValid && hours.OpenTime < hours.CloseTime

	if hours.IsClosed && !isRangeValid {
		return DayHours{IsClosed: true, OpenTime: startOfDay, CloseTime: endOfDay}, nil
	}
	if !isOpenTimeValid || !isCloseTimeValid {
		return DayHours{}, &Error{Type: BadRequest, Message: "times must use the HH:MM format"}
	}
	if !isRangeValid {
		return DayHours{}, &Error{Type: BadRequest, Message: "openTime must be before closeTime"}
	}
	return hours, nil
}

func (schedule OperationalSchedule) ToLocalTime(moment time.Time) (time.Time, *Error) {
	location, loadErr := time.LoadLocation(schedule.Timezone)
	if loadErr != nil || schedule.Timezone == "" || schedule.Timezone == time.Local.String() {
		return time.Time{}, &Error{Type: BadRequest, Message: "timezone must be a valid IANA timezone name"}
	}
	return moment.In(location), nil
}

func (schedule OperationalSchedule) WithoutDatesBefore(today string) OperationalSchedule {
	upcoming := []SpecialDate{}
	for _, specialDate := range schedule.SpecialDates {
		if specialDate.Date >= today {
			upcoming = append(upcoming, specialDate)
		}
	}
	schedule.SpecialDates = upcoming
	return schedule
}

func (schedule OperationalSchedule) hoursOn(day time.Time) DayHours {
	date := ToOperationalDate(day)
	for _, specialDate := range schedule.SpecialDates {
		if specialDate.Date == date {
			return specialDate.DayHours
		}
	}
	for _, weeklyHours := range schedule.WeeklyHours {
		if weeklyHours.Weekday == day.Weekday() {
			return weeklyHours.DayHours
		}
	}
	return DayHours{IsClosed: true}
}

func (schedule OperationalSchedule) StatusAt(now time.Time) OperationalStatus {
	clock := now.Format(operationalTimeLayout)
	status := OperationalStatus{CurrentDate: ToOperationalDate(now), CurrentTime: clock}

	today := schedule.hoursOn(now)
	if today.isOpenAt(clock) {
		status.IsOpen = true
		status.CloseTime = &today.CloseTime
		return status
	}

	status.NextOpening = schedule.nextOpeningAfter(now)
	return status
}

func (schedule OperationalSchedule) nextOpeningAfter(now time.Time) *OperationalOpening {
	clock := now.Format(operationalTimeLayout)
	for offset := 0; offset <= nextOpeningSearchDays; offset++ {
		day := time.Date(now.Year(), now.Month(), now.Day()+offset, 12, 0, 0, 0, now.Location())
		hours := schedule.hoursOn(day)
		if hours.IsClosed || (offset == 0 && hours.OpenTime <= clock) {
			continue
		}
		return &OperationalOpening{Date: ToOperationalDate(day), Time: hours.OpenTime}
	}
	return nil
}

func (schedule OperationalSchedule) Normalize(today string) (OperationalSchedule, *Error) {
	weeklyHours, err := normalizeWeeklyHours(schedule.WeeklyHours)
	if err != nil {
		return OperationalSchedule{}, err
	}
	specialDates, err := normalizeSpecialDates(schedule.SpecialDates, today)
	if err != nil {
		return OperationalSchedule{}, err
	}
	return OperationalSchedule{Timezone: schedule.Timezone, WeeklyHours: weeklyHours, SpecialDates: specialDates}, nil
}

func normalizeWeeklyHours(requested []WeeklyHours) ([]WeeklyHours, *Error) {
	isSeen := map[time.Weekday]bool{}
	normalized := []WeeklyHours{}
	for _, weeklyHours := range requested {
		if weeklyHours.Weekday < time.Sunday || weeklyHours.Weekday > time.Saturday || isSeen[weeklyHours.Weekday] {
			return nil, &Error{Type: BadRequest, Message: "weeklyHours must list each weekday from 0 to 6 exactly once"}
		}
		isSeen[weeklyHours.Weekday] = true

		hours, err := weeklyHours.DayHours.normalize()
		if err != nil {
			return nil, err
		}
		normalized = append(normalized, WeeklyHours{Weekday: weeklyHours.Weekday, DayHours: hours})
	}
	if len(normalized) != daysPerWeek {
		return nil, &Error{Type: BadRequest, Message: "weeklyHours must list each weekday from 0 to 6 exactly once"}
	}
	return normalized, nil
}

func normalizeSpecialDates(requested []SpecialDate, today string) ([]SpecialDate, *Error) {
	isSeen := map[string]bool{}
	normalized := []SpecialDate{}
	for _, specialDate := range requested {
		if _, parseErr := time.Parse(operationalDateLayout, specialDate.Date); parseErr != nil {
			return nil, &Error{Type: BadRequest, Message: "date must be a valid YYYY-MM-DD date"}
		}
		if isSeen[specialDate.Date] {
			return nil, &Error{Type: BadRequest, Message: fmt.Sprintf("special date %s is listed more than once", specialDate.Date)}
		}
		isSeen[specialDate.Date] = true

		note := strings.TrimSpace(specialDate.Note)
		if len([]rune(note)) > maxSpecialDateNoteLength {
			return nil, &Error{Type: BadRequest, Message: "note must be at most 255 characters"}
		}

		hours, err := specialDate.DayHours.normalize()
		if err != nil {
			return nil, err
		}
		if specialDate.Date < today {
			continue
		}
		normalized = append(normalized, SpecialDate{Date: specialDate.Date, Note: note, DayHours: hours})
	}
	return normalized, nil
}
