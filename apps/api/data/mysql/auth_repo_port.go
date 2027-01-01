package mysql

import (
	"apps/api/domain"
	"context"
	"time"

	"gorm.io/gorm"
)

func NewAuthRepoPort(db *gorm.DB) domain.AuthRepoPort {
	return Repository{db: db}
}

func (repo Repository) GetUserByUsername(ctx context.Context, username string) (domain.User, *domain.Error) {
	db := GetDbFromCtx(ctx, repo.db)
	var user User
	result := db.Table("users").Preload("Role.Permissions").Where("username = ?", username).First(&user)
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

func (repo Repository) CreateRefreshToken(ctx context.Context, refreshToken domain.RefreshToken) *domain.Error {
	db := GetDbFromCtx(ctx, repo.db)
	payload := ToRefreshTokenDB(refreshToken)
	result := db.Table("refresh_tokens").Create(&payload)
	return ToErrorCtx(ctx, result.Error, "CreateRefreshToken")
}

func (repo Repository) GetRefreshTokenByHash(ctx context.Context, tokenHash string) (domain.RefreshToken, *domain.Error) {
	db := GetDbFromCtx(ctx, repo.db)
	var refreshToken RefreshToken
	result := db.Table("refresh_tokens").Where("token_hash = ?", tokenHash).First(&refreshToken)
	return ToRefreshTokenDomain(refreshToken), ToErrorCtx(ctx, result.Error, "GetRefreshTokenByHash")
}

func (repo Repository) ExtendRefreshTokenById(ctx context.Context, id int64, expiresAt time.Time) *domain.Error {
	db := GetDbFromCtx(ctx, repo.db)
	result := db.Table("refresh_tokens").Where("id = ?", id).Update("expires_at", expiresAt)
	return ToErrorCtx(ctx, result.Error, "ExtendRefreshTokenById")
}

func (repo Repository) RevokeRefreshTokenByHash(ctx context.Context, tokenHash string, revokedAt time.Time) *domain.Error {
	db := GetDbFromCtx(ctx, repo.db)
	result := db.Table("refresh_tokens").Where("token_hash = ? AND revoked_at IS NULL", tokenHash).Update("revoked_at", revokedAt)
	return ToErrorCtx(ctx, result.Error, "RevokeRefreshTokenByHash")
}
