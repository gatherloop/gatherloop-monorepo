//go:generate mockgen -source=role_port.go -destination=../data/mock/role_port.go -package=mock

package domain

import "context"

type RoleRepoPort interface {
	BeginTransaction(ctx context.Context, callback func(ctxWithTx context.Context) *Error) *Error
	GetRoleList(ctx context.Context) ([]Role, *Error)
	GetRoleById(ctx context.Context, id int64) (Role, *Error)
	GetRoleByIdForUpdate(ctx context.Context, id int64) (Role, *Error)
	GetRoleByName(ctx context.Context, name string) (Role, *Error)
	CountActiveUsersByRoleId(ctx context.Context, roleId int64) (int64, *Error)
	CreateRole(ctx context.Context, role Role) (Role, *Error)
	UpdateRoleById(ctx context.Context, role Role, id int64) (Role, *Error)
	DeleteRoleById(ctx context.Context, id int64) *Error
}
