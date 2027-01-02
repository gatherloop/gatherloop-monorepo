//go:generate mockgen -source=game_port.go -destination=../data/mock/game_port.go -package=mock

package domain

import (
	"context"
)

type GameRepoPort interface {
	BeginTransaction(ctx context.Context, callback func(ctxWithTx context.Context) *Error) *Error
	GetGameList(ctx context.Context, query string, sortBy SortBy, order Order, skip int, limit int) ([]Game, *Error)
	GetGameListTotal(ctx context.Context, query string) (int64, *Error)
	GetGameById(ctx context.Context, id int64) (Game, *Error)
	CreateGame(ctx context.Context, game Game) (Game, *Error)
	UpdateGameById(ctx context.Context, game Game, id int64) (Game, *Error)
	DeleteGameById(ctx context.Context, id int64) *Error
}
