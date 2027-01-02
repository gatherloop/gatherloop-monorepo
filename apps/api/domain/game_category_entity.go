package domain

import "time"

type GameCategory struct {
	Id        int64
	Name      string
	GameCount int64
	CreatedAt time.Time
	DeletedAt *time.Time
}
