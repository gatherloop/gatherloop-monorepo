package domain

import (
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"time"
)

const RefreshTokenLifetime = 30 * 24 * time.Hour

const refreshTokenBytes = 32

type RefreshToken struct {
	Id        int64
	UserId    int64
	TokenHash string
	ExpiresAt time.Time
	RevokedAt *time.Time
	CreatedAt time.Time
}

func (refreshToken RefreshToken) IsActive(now time.Time) bool {
	return refreshToken.RevokedAt == nil && now.Before(refreshToken.ExpiresAt)
}

func GenerateRefreshToken() (string, *Error) {
	raw := make([]byte, refreshTokenBytes)
	if _, err := rand.Read(raw); err != nil {
		return "", &Error{Type: InternalServerError, Message: err.Error()}
	}
	return base64.RawURLEncoding.EncodeToString(raw), nil
}

func HashRefreshToken(token string) string {
	digest := sha256.Sum256([]byte(token))
	return hex.EncodeToString(digest[:])
}
