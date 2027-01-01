package domain

import (
	"apps/api/utils"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

type AccessToken struct {
	UserId    int64
	Username  string
	Role      Role
	ExpiresAt time.Time
}

type accessTokenClaims struct {
	UserId       int64        `json:"id"`
	Username     string       `json:"username"`
	IsSuperAdmin bool         `json:"isSuperAdmin"`
	Permissions  []Permission `json:"permissions,omitempty"`
	jwt.RegisteredClaims
}

func (accessToken AccessToken) Sign() (string, *Error) {
	claims := accessTokenClaims{
		UserId:           accessToken.UserId,
		Username:         accessToken.Username,
		IsSuperAdmin:     accessToken.Role.IsSuperAdmin,
		RegisteredClaims: jwt.RegisteredClaims{ExpiresAt: jwt.NewNumericDate(accessToken.ExpiresAt)},
	}
	if !accessToken.Role.IsSuperAdmin {
		claims.Permissions = accessToken.Role.EffectivePermissions()
	}

	signed, err := jwt.NewWithClaims(jwt.SigningMethodHS256, claims).SignedString([]byte(utils.GetEnv().JwtSecret))
	if err != nil {
		return "", &Error{Type: InternalServerError, Message: err.Error()}
	}
	return signed, nil
}

func ParseAccessToken(signed string) (AccessToken, *Error) {
	var claims accessTokenClaims
	_, err := jwt.ParseWithClaims(signed, &claims, func(*jwt.Token) (interface{}, error) {
		return []byte(utils.GetEnv().JwtSecret), nil
	}, jwt.WithValidMethods([]string{jwt.SigningMethodHS256.Alg()}), jwt.WithExpirationRequired())
	if err != nil {
		return AccessToken{}, &Error{Type: Unauthorized, Message: err.Error()}
	}

	return AccessToken{
		UserId:    claims.UserId,
		Username:  claims.Username,
		Role:      Role{IsSuperAdmin: claims.IsSuperAdmin, Permissions: claims.Permissions},
		ExpiresAt: claims.ExpiresAt.Time,
	}, nil
}
