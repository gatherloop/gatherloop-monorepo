package mysql

import "time"

type Role struct {
	Id           int64
	Name         string
	IsSuperAdmin bool
	Permissions  []RolePermission
	CreatedAt    time.Time
}

type RolePermission struct {
	RoleId     int64
	Permission string
}
