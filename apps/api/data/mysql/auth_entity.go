package mysql

import "time"

type User struct {
	Id        int64
	Username  string
	Name      string
	Password  string
	CreatedAt time.Time
	DeletedAt *time.Time
}
