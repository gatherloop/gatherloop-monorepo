package mysql

import (
	"apps/api/domain"
	"context"
	"time"

	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

func NewUserRepoPort(db *gorm.DB) domain.UserRepoPort {
	return Repository{db: db}
}

func (repo Repository) GetUserList(ctx context.Context) ([]domain.User, *domain.Error) {
	db := GetDbFromCtx(ctx, repo.db)
	var users []User
	result := db.Table("users").Preload("Role").Where("deleted_at IS NULL").Order("name ASC, id ASC").Find(&users)
	return ToUserListDomain(users), ToErrorCtx(ctx, result.Error, "GetUserList")
}

func (repo Repository) GetActiveSuperAdminIdsForUpdate(ctx context.Context) ([]int64, *domain.Error) {
	db := GetDbFromCtx(ctx, repo.db)
	var ids []int64
	result := db.Table("users").
		Clauses(clause.Locking{Strength: "UPDATE"}).
		Joins("JOIN roles ON roles.id = users.role_id").
		Where("roles.is_super_admin = TRUE AND users.deleted_at IS NULL").
		Pluck("users.id", &ids)
	return ids, ToErrorCtx(ctx, result.Error, "GetActiveSuperAdminIdsForUpdate")
}

func (repo Repository) CreateUser(ctx context.Context, user domain.User) (int64, *domain.Error) {
	db := GetDbFromCtx(ctx, repo.db)
	payload := ToUserDB(user)
	result := db.Table("users").Omit("Role", "CreatedAt").Create(&payload)
	return payload.Id, ToErrorCtx(ctx, result.Error, "CreateUser")
}

func (repo Repository) UpdateUserRoleById(ctx context.Context, roleId int64, id int64) *domain.Error {
	db := GetDbFromCtx(ctx, repo.db)
	result := db.Table("users").Where("id = ?", id).Update("role_id", roleId)
	return ToErrorCtx(ctx, result.Error, "UpdateUserRoleById")
}

func (repo Repository) UpdateUserPasswordById(ctx context.Context, passwordHash string, id int64) *domain.Error {
	db := GetDbFromCtx(ctx, repo.db)
	result := db.Table("users").Where("id = ?", id).Update("password", passwordHash)
	return ToErrorCtx(ctx, result.Error, "UpdateUserPasswordById")
}

func (repo Repository) DeactivateUserById(ctx context.Context, id int64, deactivatedAt time.Time) *domain.Error {
	db := GetDbFromCtx(ctx, repo.db)
	result := db.Table("users").Where("id = ?", id).Update("deleted_at", deactivatedAt)
	return ToErrorCtx(ctx, result.Error, "DeactivateUserById")
}

func (repo Repository) RevokeRefreshTokensByUserId(ctx context.Context, userId int64, revokedAt time.Time) *domain.Error {
	db := GetDbFromCtx(ctx, repo.db)
	result := db.Table("refresh_tokens").Where("user_id = ? AND revoked_at IS NULL", userId).Update("revoked_at", revokedAt)
	return ToErrorCtx(ctx, result.Error, "RevokeRefreshTokensByUserId")
}
