package domain_test

import (
	"apps/api/domain"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestRefreshToken_IsActive(t *testing.T) {
	now := time.Now()

	assert.True(t, domain.RefreshToken{ExpiresAt: now.Add(time.Second)}.IsActive(now))
	assert.False(t, domain.RefreshToken{ExpiresAt: now}.IsActive(now))
	assert.False(t, domain.RefreshToken{ExpiresAt: now.Add(time.Hour), RevokedAt: &now}.IsActive(now))
}

func TestGenerateRefreshToken_IsUniqueAndHashed(t *testing.T) {
	first, err := domain.GenerateRefreshToken()
	require.Nil(t, err)
	second, err := domain.GenerateRefreshToken()
	require.Nil(t, err)

	assert.NotEqual(t, first, second)
	assert.Len(t, domain.HashRefreshToken(first), 64)
	assert.NotContains(t, domain.HashRefreshToken(first), first)
}
