package domain_test

import (
	"apps/api/domain"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestAccessToken_CarriesTheRole(t *testing.T) {
	t.Setenv("JWT_SECRET", "test-secret")
	expiresAt := time.Now().Add(time.Minute).Truncate(time.Second)

	for name, role := range map[string]domain.Role{
		"restricted":  {Permissions: []domain.Permission{domain.PermissionProductView}},
		"super admin": {IsSuperAdmin: true},
	} {
		t.Run(name, func(t *testing.T) {
			accessToken := domain.AccessToken{UserId: 7, Username: "admin", Role: role, ExpiresAt: expiresAt}
			signed, err := accessToken.Sign()
			require.Nil(t, err)

			parsed, err := domain.ParseAccessToken(signed)

			require.Nil(t, err)
			assert.Equal(t, accessToken.UserId, parsed.UserId)
			assert.Equal(t, role, parsed.Role)
			assert.True(t, expiresAt.Equal(parsed.ExpiresAt))
		})
	}
}

func TestParseAccessToken_RejectsExpiredTokens(t *testing.T) {
	t.Setenv("JWT_SECRET", "test-secret")
	signed, err := domain.AccessToken{UserId: 7, ExpiresAt: time.Now().Add(-time.Second)}.Sign()
	require.Nil(t, err)

	_, err = domain.ParseAccessToken(signed)

	require.NotNil(t, err)
	assert.Equal(t, domain.Unauthorized, err.Type)
}
