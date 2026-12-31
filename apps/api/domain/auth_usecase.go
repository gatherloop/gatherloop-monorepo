package domain

import (
	"apps/api/utils"
	"context"
	"time"

	"golang.org/x/crypto/bcrypt"
)

type AuthUsecase struct {
	authRepoPort AuthRepoPort
}

func NewAuthUsecase(authRepoPort AuthRepoPort) AuthUsecase {
	return AuthUsecase{authRepoPort: authRepoPort}
}

func (usecase AuthUsecase) Login(ctx context.Context, loginRequest LoginRequest) (Session, *Error) {
	user, err := usecase.authRepoPort.GetUserByUsername(ctx, loginRequest.Username)
	if err != nil {
		return Session{}, err
	}

	passwordMismatch := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(loginRequest.Password))
	if passwordMismatch != nil || user.DeletedAt != nil {
		return Session{}, &Error{Type: BadRequest, Message: "wrong credential"}
	}

	accessToken, err := createAccessToken(user)
	if err != nil {
		return Session{}, err
	}

	refreshToken, err := GenerateRefreshToken()
	if err != nil {
		return Session{}, err
	}

	expiresAt := time.Now().Add(RefreshTokenLifetime)
	if err := usecase.authRepoPort.CreateRefreshToken(ctx, RefreshToken{
		UserId:    user.Id,
		TokenHash: HashRefreshToken(refreshToken),
		ExpiresAt: expiresAt,
	}); err != nil {
		return Session{}, err
	}

	return Session{AccessToken: accessToken, RefreshToken: refreshToken, RefreshExpiresAt: expiresAt, User: user}, nil
}

func (usecase AuthUsecase) RefreshSession(ctx context.Context, token string) (Session, *Error) {
	sessionExpired := &Error{Type: Unauthorized, Message: "session expired"}

	refreshToken, err := usecase.authRepoPort.GetRefreshTokenByHash(ctx, HashRefreshToken(token))
	if err != nil {
		if err.Type == NotFound {
			return Session{}, sessionExpired
		}
		return Session{}, err
	}

	now := time.Now()
	if !refreshToken.IsActive(now) {
		return Session{}, sessionExpired
	}

	user, err := usecase.authRepoPort.GetUserById(ctx, refreshToken.UserId)
	if err != nil {
		if err.Type == NotFound {
			return Session{}, sessionExpired
		}
		return Session{}, err
	}

	accessToken, err := createAccessToken(user)
	if err != nil {
		return Session{}, err
	}

	expiresAt := now.Add(RefreshTokenLifetime)
	if err := usecase.authRepoPort.ExtendRefreshTokenById(ctx, refreshToken.Id, expiresAt); err != nil {
		return Session{}, err
	}

	return Session{AccessToken: accessToken, RefreshToken: token, RefreshExpiresAt: expiresAt, User: user}, nil
}

func (usecase AuthUsecase) Logout(ctx context.Context, token string) *Error {
	if token == "" {
		return nil
	}
	return usecase.authRepoPort.RevokeRefreshTokenByHash(ctx, HashRefreshToken(token), time.Now())
}

func createAccessToken(user User) (string, *Error) {
	lifetime := time.Duration(utils.GetEnv().AccessTokenLifetimeSeconds) * time.Second
	return AccessToken{
		UserId:    user.Id,
		Username:  user.Username,
		Role:      user.Role,
		ExpiresAt: time.Now().Add(lifetime),
	}.Sign()
}

func (usecase AuthUsecase) GetProfile(ctx context.Context, userId int64) (User, *Error) {
	return usecase.authRepoPort.GetUserById(ctx, userId)
}

func (usecase AuthUsecase) Authorize(role Role, anyOf []Permission) *Error {
	for _, permission := range anyOf {
		if role.Can(permission) {
			return nil
		}
	}

	return &Error{Type: Forbidden, Message: "you don't have access to this feature"}
}

func (usecase AuthUsecase) AuthorizeSuperAdmin(ctx context.Context, userId int64) *Error {
	user, err := usecase.authRepoPort.GetUserById(ctx, userId)
	if err != nil {
		if err.Type == NotFound {
			return &Error{Type: Unauthorized, Message: "user is not active"}
		}
		return err
	}

	if !user.Role.IsSuperAdmin {
		return &Error{Type: Forbidden, Message: "only a super admin can manage roles and users"}
	}
	return nil
}

func (usecase AuthUsecase) UpdateProfile(ctx context.Context, userId int64, profileRequest ProfileRequest) (User, *Error) {
	if profileRequest.Username == "" || profileRequest.Name == "" {
		return User{}, &Error{Type: BadRequest, Message: "username and name are required"}
	}

	existingUser, err := usecase.authRepoPort.GetUserByUsername(ctx, profileRequest.Username)
	if err != nil && err.Type != NotFound {
		return User{}, err
	}
	if err == nil && existingUser.Id != userId {
		return User{}, &Error{Type: BadRequest, Message: "username already taken"}
	}

	if err := usecase.authRepoPort.UpdateUserById(ctx, User{Username: profileRequest.Username, Name: profileRequest.Name}, userId); err != nil {
		return User{}, err
	}

	return usecase.authRepoPort.GetUserById(ctx, userId)
}
