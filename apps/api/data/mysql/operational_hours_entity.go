package mysql

import "time"

type OperationalWeeklyHours struct {
	Weekday   int
	IsClosed  bool
	OpenTime  string
	CloseTime string
}

type OperationalSpecialDate struct {
	Date      time.Time
	IsClosed  bool
	OpenTime  string
	CloseTime string
	Note      string
}
