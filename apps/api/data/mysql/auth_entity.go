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

type RefreshToken struct {
	Id        int64
	UserId    int64
	TokenHash string
	ExpiresAt time.Time
	RevokedAt *time.Time
	CreatedAt time.Time
}
