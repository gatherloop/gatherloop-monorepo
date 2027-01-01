//go:generate mockgen -source=auth_port.go -destination=../data/mock/auth_port.go -package=mock

package domain

import (
	"context"
	"time"
)

type AuthRepoPort interface {
	GetUserByUsername(ctx context.Context, username string) (User, *Error)
	GetUserById(ctx context.Context, id int64) (User, *Error)
	UpdateUserById(ctx context.Context, user User, id int64) *Error
	CreateRefreshToken(ctx context.Context, refreshToken RefreshToken) *Error
	GetRefreshTokenByHash(ctx context.Context, tokenHash string) (RefreshToken, *Error)
	ExtendRefreshTokenById(ctx context.Context, id int64, expiresAt time.Time) *Error
	RevokeRefreshTokenByHash(ctx context.Context, tokenHash string, revokedAt time.Time) *Error
}
