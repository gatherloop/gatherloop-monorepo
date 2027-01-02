package domain

import "time"

type GameCategory struct {
	Id        int64
	Name      string
	CreatedAt time.Time
	DeletedAt *time.Time
}
