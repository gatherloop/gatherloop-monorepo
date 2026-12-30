package domain

import (
	"apps/api/utils"
	"context"

	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
)

type AuthUsecase struct {
	authRepoPort AuthRepoPort
}

func NewAuthUsecase(authRepoPort AuthRepoPort) AuthUsecase {
	return AuthUsecase{authRepoPort: authRepoPort}
}

func (usecase AuthUsecase) Login(ctx context.Context, loginRequest LoginRequest) (string, *Error) {
	user, err := usecase.authRepoPort.GetUserByUsername(ctx, loginRequest.Username)
	if err != nil {
		return "", err
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(loginRequest.Password)); err != nil {
		return "", &Error{Type: BadRequest, Message: "wrong credential"}
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"id":       user.Id,
		"username": user.Username,
	})

	tokenString, tokenError := token.SignedString([]byte(utils.GetEnv().JwtSecret))
	if tokenError != nil {
		return "", &Error{Type: InternalServerError, Message: tokenError.Error()}
	}

	return tokenString, nil
}

func (usecase AuthUsecase) GetProfile(ctx context.Context, userId int64) (User, *Error) {
	return usecase.authRepoPort.GetUserById(ctx, userId)
}

func (usecase AuthUsecase) Authorize(ctx context.Context, userId int64, anyOf []Permission) *Error {
	user, err := usecase.authRepoPort.GetUserById(ctx, userId)
	if err != nil {
		if err.Type == NotFound {
			return &Error{Type: Unauthorized, Message: "user is not active"}
		}
		return err
	}

	for _, permission := range anyOf {
		if user.Role.Can(permission) {
			return nil
		}
	}

	return &Error{Type: Forbidden, Message: "you don't have access to this feature"}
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
