package mysql

import "apps/api/domain"

func ToRoleDomain(dbRole Role) domain.Role {
	permissions := []domain.Permission{}
	for _, rolePermission := range dbRole.Permissions {
		permissions = append(permissions, domain.Permission(rolePermission.Permission))
	}

	return domain.Role{
		Id:           dbRole.Id,
		Name:         dbRole.Name,
		IsSuperAdmin: dbRole.IsSuperAdmin,
		Permissions:  permissions,
		CreatedAt:    dbRole.CreatedAt,
	}
}

func ToRoleListDomain(dbRoles []Role) []domain.Role {
	roles := []domain.Role{}
	for _, dbRole := range dbRoles {
		roles = append(roles, ToRoleDomain(dbRole))
	}
	return roles
}
