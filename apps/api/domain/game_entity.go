package domain

import "time"

type Game struct {
	Id                int64
	CategoryId        int64
	Category          GameCategory
	Title             string
	Description       string
	ImageUrl          *string
	MinPlayers        int32
	MaxPlayers        int32
	MinPlayingMinutes int32
	MaxPlayingMinutes int32
	MinAge            int32
	Complexity        float64
	CreatedAt         time.Time
	DeletedAt         *time.Time
}
