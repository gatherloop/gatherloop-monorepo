package domain

import "time"

type User struct {
	Id        int64
	Username  string
	Name      string
	Password  string
	Role      Role
	CreatedAt time.Time
	DeletedAt *time.Time
}

type LoginRequest struct {
	Username string
	Password string
}

type ProfileRequest struct {
	Username string
	Name     string
}
