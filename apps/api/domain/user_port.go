//go:generate mockgen -source=user_port.go -destination=../data/mock/user_port.go -package=mock

package domain

import (
	"context"
	"time"
)

type UserRepoPort interface {
	BeginTransaction(ctx context.Context, callback func(ctxWithTx context.Context) *Error) *Error
	GetUserList(ctx context.Context) ([]User, *Error)
	GetUserById(ctx context.Context, id int64) (User, *Error)
	GetUserByUsername(ctx context.Context, username string) (User, *Error)
	GetActiveSuperAdminIdsForUpdate(ctx context.Context) ([]int64, *Error)
	CreateUser(ctx context.Context, user User) (int64, *Error)
	UpdateUserById(ctx context.Context, user User, id int64) *Error
	UpdateUserRoleById(ctx context.Context, roleId int64, id int64) *Error
	UpdateUserPasswordById(ctx context.Context, passwordHash string, id int64) *Error
	DeactivateUserById(ctx context.Context, id int64, deactivatedAt time.Time) *Error
	RevokeRefreshTokensByUserId(ctx context.Context, userId int64, revokedAt time.Time) *Error
}
