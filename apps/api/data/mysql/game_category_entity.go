package mysql

import "time"

type GameCategory struct {
	Id        int64
	Name      string
	GameCount int64 `gorm:"->"`
	CreatedAt time.Time
	DeletedAt *time.Time
}
