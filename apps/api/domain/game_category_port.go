//go:generate mockgen -source=game_category_port.go -destination=../data/mock/game_category_port.go -package=mock

package domain

import (
	"context"
)

type GameCategoryRepoPort interface {
	BeginTransaction(ctx context.Context, callback func(ctxWithTx context.Context) *Error) *Error
	GetGameCategoryList(ctx context.Context) ([]GameCategory, *Error)
	GetGameCategoryById(ctx context.Context, id int64) (GameCategory, *Error)
	CreateGameCategory(ctx context.Context, gameCategory GameCategory) (GameCategory, *Error)
	UpdateGameCategoryById(ctx context.Context, gameCategory GameCategory, id int64) (GameCategory, *Error)
	DeleteGameCategoryById(ctx context.Context, id int64) *Error
}
