package mysql

import (
	"apps/api/domain"
	"context"
	"fmt"
	"time"

	"gorm.io/gorm"
)

func NewGameRepoPort(db *gorm.DB) domain.GameRepoPort {
	return Repository{db: db}
}

func (repo Repository) GetGameList(ctx context.Context, query string, sortBy domain.SortBy, order domain.Order, skip int, limit int) ([]domain.Game, *domain.Error) {
	db := GetDbFromCtx(ctx, repo.db)
	var games []Game
	result := db.Table("games").Preload("Category").Where("deleted_at", nil).Order(fmt.Sprintf("%s %s", ToSortByColumn(sortBy), ToOrderColumn(order)))

	if query != "" {
		result = result.Where("title LIKE ?", "%"+query+"%")
	}

	if skip > 0 {
		result = result.Offset(skip)
	}

	if limit > 0 {
		result = result.Limit(limit)
	}

	result = result.Find(&games)

	return ToGameListDomain(games), ToErrorCtx(ctx, result.Error, "GetGameList")
}

func (repo Repository) GetGameListTotal(ctx context.Context, query string) (int64, *domain.Error) {
	db := GetDbFromCtx(ctx, repo.db)
	var count int64
	result := db.Table("games").Where("deleted_at", nil)

	if query != "" {
		result = result.Where("title LIKE ?", "%"+query+"%")
	}

	result = result.Count(&count)

	return count, ToErrorCtx(ctx, result.Error, "GetGameListTotal")
}

func (repo Repository) GetGameById(ctx context.Context, id int64) (domain.Game, *domain.Error) {
	db := GetDbFromCtx(ctx, repo.db)
	var game Game
	result := db.Table("games").Preload("Category").Where("id = ?", id).Where("deleted_at", nil).First(&game)
	return ToGameDomain(game), ToErrorCtx(ctx, result.Error, "GetGameById")
}

func (repo Repository) CreateGame(ctx context.Context, game domain.Game) (domain.Game, *domain.Error) {
	db := GetDbFromCtx(ctx, repo.db)
	payload := ToGameDB(game)
	if result := db.Table("games").Omit("Category").Create(&payload); result.Error != nil {
		return domain.Game{}, ToErrorCtx(ctx, result.Error, "CreateGame")
	}

	return repo.GetGameById(ctx, payload.Id)
}

func (repo Repository) UpdateGameById(ctx context.Context, game domain.Game, id int64) (domain.Game, *domain.Error) {
	db := GetDbFromCtx(ctx, repo.db)
	payload := ToGameDB(game)
	result := db.Table("games").Where("id = ?", id).
		Select("category_id", "title", "description", "image_url", "min_players", "max_players", "min_playing_minutes", "max_playing_minutes", "min_age", "complexity").
		Updates(&payload)
	if result.Error != nil {
		return domain.Game{}, ToErrorCtx(ctx, result.Error, "UpdateGameById")
	}

	return repo.GetGameById(ctx, id)
}

func (repo Repository) DeleteGameById(ctx context.Context, id int64) *domain.Error {
	db := GetDbFromCtx(ctx, repo.db)
	result := db.Table("games").Where("id = ?", id).Update("deleted_at", time.Now())
	return ToErrorCtx(ctx, result.Error, "DeleteGameById")
}
