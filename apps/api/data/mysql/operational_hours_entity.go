package mysql

import "time"

type OperationalSettings struct {
	Id       int
	Timezone string
}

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
