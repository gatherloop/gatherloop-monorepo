package mysql

import (
	"apps/api/domain"
	"context"
	"time"

	"gorm.io/gorm"
)

func NewGameCategoryRepoPort(db *gorm.DB) domain.GameCategoryRepoPort {
	return Repository{db: db}
}

func (repo Repository) GetGameCategoryList(ctx context.Context) ([]domain.GameCategory, *domain.Error) {
	db := GetDbFromCtx(ctx, repo.db)
	var gameCategories []GameCategory
	result := db.Table("game_categories").Where("deleted_at", nil).Order("name ASC").Find(&gameCategories)
	return ToGameCategoryListDomain(gameCategories), ToErrorCtx(ctx, result.Error, "GetGameCategoryList")
}

func (repo Repository) GetGameCategoryById(ctx context.Context, id int64) (domain.GameCategory, *domain.Error) {
	db := GetDbFromCtx(ctx, repo.db)
	var gameCategory GameCategory
	result := db.Table("game_categories").Where("id = ?", id).Where("deleted_at", nil).First(&gameCategory)
	return ToGameCategoryDomain(gameCategory), ToErrorCtx(ctx, result.Error, "GetGameCategoryById")
}

func (repo Repository) CreateGameCategory(ctx context.Context, gameCategory domain.GameCategory) (domain.GameCategory, *domain.Error) {
	db := GetDbFromCtx(ctx, repo.db)
	payload := ToGameCategoryDB(gameCategory)
	result := db.Table("game_categories").Create(&payload)
	return ToGameCategoryDomain(payload), ToErrorCtx(ctx, result.Error, "CreateGameCategory")
}

func (repo Repository) UpdateGameCategoryById(ctx context.Context, gameCategory domain.GameCategory, id int64) (domain.GameCategory, *domain.Error) {
	db := GetDbFromCtx(ctx, repo.db)
	payload := ToGameCategoryDB(gameCategory)
	if result := db.Table("game_categories").Where("id = ?", id).Select("name").Updates(&payload); result.Error != nil {
		return domain.GameCategory{}, ToErrorCtx(ctx, result.Error, "UpdateGameCategoryById")
	}

	return repo.GetGameCategoryById(ctx, id)
}

func (repo Repository) DeleteGameCategoryById(ctx context.Context, id int64) *domain.Error {
	db := GetDbFromCtx(ctx, repo.db)
	result := db.Table("game_categories").Where("id = ?", id).Update("deleted_at", time.Now())
	return ToErrorCtx(ctx, result.Error, "DeleteGameCategoryById")
}
