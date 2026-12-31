package mysql

import (
	"apps/api/domain"
	"context"

	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

func NewRoleRepoPort(db *gorm.DB) domain.RoleRepoPort {
	return Repository{db: db}
}

func (repo Repository) GetRoleList(ctx context.Context) ([]domain.Role, *domain.Error) {
	db := GetDbFromCtx(ctx, repo.db)
	var roles []Role
	result := db.Table("roles").Preload("Permissions").Order("is_super_admin DESC, name ASC").Find(&roles)
	return ToRoleListDomain(roles), ToErrorCtx(ctx, result.Error, "GetRoleList")
}

func (repo Repository) GetRoleById(ctx context.Context, id int64) (domain.Role, *domain.Error) {
	db := GetDbFromCtx(ctx, repo.db)
	var role Role
	result := db.Table("roles").Preload("Permissions").Where("id = ?", id).First(&role)
	return ToRoleDomain(role), ToErrorCtx(ctx, result.Error, "GetRoleById")
}

func (repo Repository) GetRoleByIdForUpdate(ctx context.Context, id int64) (domain.Role, *domain.Error) {
	db := GetDbFromCtx(ctx, repo.db)
	var role Role
	result := db.Table("roles").Clauses(clause.Locking{Strength: "UPDATE"}).Where("id = ?", id).First(&role)
	return ToRoleDomain(role), ToErrorCtx(ctx, result.Error, "GetRoleByIdForUpdate")
}

func (repo Repository) GetRoleByName(ctx context.Context, name string) (domain.Role, *domain.Error) {
	db := GetDbFromCtx(ctx, repo.db)
	var role Role
	result := db.Table("roles").Where("name = ?", name).First(&role)
	return ToRoleDomain(role), ToErrorCtx(ctx, result.Error, "GetRoleByName")
}

func (repo Repository) CountActiveUsersByRoleId(ctx context.Context, roleId int64) (int64, *domain.Error) {
	db := GetDbFromCtx(ctx, repo.db)
	var count int64
	result := db.Table("users").Where("role_id = ? AND deleted_at IS NULL", roleId).Count(&count)
	return count, ToErrorCtx(ctx, result.Error, "CountActiveUsersByRoleId")
}

func (repo Repository) CreateRole(ctx context.Context, role domain.Role) (domain.Role, *domain.Error) {
	db := GetDbFromCtx(ctx, repo.db)
	payload := Role{Name: role.Name}
	if result := db.Table("roles").Omit("Permissions", "CreatedAt").Create(&payload); result.Error != nil {
		return domain.Role{}, ToErrorCtx(ctx, result.Error, "CreateRole")
	}
	if err := repo.createRolePermissions(ctx, payload.Id, role.Permissions); err != nil {
		return domain.Role{}, err
	}
	return repo.GetRoleById(ctx, payload.Id)
}

func (repo Repository) UpdateRoleById(ctx context.Context, role domain.Role, id int64) (domain.Role, *domain.Error) {
	db := GetDbFromCtx(ctx, repo.db)
	if result := db.Table("roles").Where("id = ?", id).Update("name", role.Name); result.Error != nil {
		return domain.Role{}, ToErrorCtx(ctx, result.Error, "UpdateRoleById")
	}
	if result := db.Table("role_permissions").Where("role_id = ?", id).Delete(&RolePermission{}); result.Error != nil {
		return domain.Role{}, ToErrorCtx(ctx, result.Error, "UpdateRoleById")
	}
	if err := repo.createRolePermissions(ctx, id, role.Permissions); err != nil {
		return domain.Role{}, err
	}
	return repo.GetRoleById(ctx, id)
}

func (repo Repository) DeleteRoleById(ctx context.Context, id int64) *domain.Error {
	db := GetDbFromCtx(ctx, repo.db)
	result := db.Table("roles").Where("id = ?", id).Delete(&Role{})
	return ToErrorCtx(ctx, result.Error, "DeleteRoleById")
}

func (repo Repository) createRolePermissions(ctx context.Context, roleId int64, permissions []domain.Permission) *domain.Error {
	if len(permissions) == 0 {
		return nil
	}

	payload := []RolePermission{}
	for _, permission := range permissions {
		payload = append(payload, RolePermission{RoleId: roleId, Permission: string(permission)})
	}

	db := GetDbFromCtx(ctx, repo.db)
	result := db.Table("role_permissions").Create(&payload)
	return ToErrorCtx(ctx, result.Error, "createRolePermissions")
}
