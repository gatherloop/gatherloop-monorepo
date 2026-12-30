package mysql

import "time"

type User struct {
	Id        int64
	Username  string
	Name      string
	Password  string
	RoleId    int64
	Role      Role
	CreatedAt time.Time
	DeletedAt *time.Time
}
