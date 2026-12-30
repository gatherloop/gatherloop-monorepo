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

type Session struct {
	AccessToken      string
	RefreshToken     string
	RefreshExpiresAt time.Time
	User             User
}

type LoginRequest struct {
	Username string
	Password string
}

type ProfileRequest struct {
	Username string
	Name     string
}
