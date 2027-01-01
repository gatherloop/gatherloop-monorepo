package domain

import (
	"fmt"

	"golang.org/x/crypto/bcrypt"
)

const (
	MinPasswordLength = 8
	MaxPasswordLength = 72
)

type UserRequest struct {
	Username string
	Name     string
	RoleId   int64
}

func HashPassword(password string) (string, *Error) {
	if len(password) < MinPasswordLength || len(password) > MaxPasswordLength {
		return "", &Error{Type: BadRequest, Message: fmt.Sprintf("password must be %d to %d characters", MinPasswordLength, MaxPasswordLength)}
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return "", &Error{Type: InternalServerError, Message: err.Error()}
	}
	return string(hash), nil
}
