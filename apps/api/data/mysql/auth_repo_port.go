package mysql

import (
	"apps/api/domain"
	"context"

	"gorm.io/gorm"
)

func NewAuthRepoPort(db *gorm.DB) domain.AuthRepoPort {
	return Repository{db: db}
}

func (repo Repository) GetUserByUsername(ctx context.Context, username string) (domain.User, *domain.Error) {
	db := GetDbFromCtx(ctx, repo.db)
	var user User
	result := db.Table("users").Where("username = ?", username).First(&user)
	return ToUserDomain(user), ToErrorCtx(ctx, result.Error, "GetUserByUsername")
}

func (repo Repository) GetUserById(ctx context.Context, id int64) (domain.User, *domain.Error) {
	db := GetDbFromCtx(ctx, repo.db)
	var user User
	result := db.Table("users").Preload("Role.Permissions").Where("id = ? AND deleted_at IS NULL", id).First(&user)
	return ToUserDomain(user), ToErrorCtx(ctx, result.Error, "GetUserById")
}

func (repo Repository) UpdateUserById(ctx context.Context, user domain.User, id int64) *domain.Error {
	db := GetDbFromCtx(ctx, repo.db)
	result := db.Table("users").Where("id = ?", id).Updates(map[string]interface{}{
		"username": user.Username,
		"name":     user.Name,
	})
	return ToErrorCtx(ctx, result.Error, "UpdateUserById")
}
