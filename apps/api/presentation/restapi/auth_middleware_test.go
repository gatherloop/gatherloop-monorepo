package restapi_test

import (
	"apps/api/domain"
	"apps/api/presentation/restapi"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestCheckAuth_PutsUserIdInContext(t *testing.T) {
	t.Setenv("JWT_SECRET", "test-secret")
	token := signAccessToken(t, domain.Role{}, time.Now().Add(time.Minute))

	var userId int64
	var found bool
	handler := restapi.CheckAuth(func(w http.ResponseWriter, r *http.Request) {
		userId, found = restapi.GetUserIdFromContext(r.Context())
	})

	req := httptest.NewRequest(http.MethodGet, "/profile", nil)
	req.AddCookie(&http.Cookie{Name: "Authorization", Value: "Bearer " + token})
	handler(httptest.NewRecorder(), req)

	assert.True(t, found)
	assert.Equal(t, int64(7), userId)
}

func TestCheckAuth_RejectsUnusableTokens(t *testing.T) {
	t.Setenv("JWT_SECRET", "test-secret")
	withoutExpiry, err := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{"id": 7, "isSuperAdmin": true}).SignedString([]byte("test-secret"))
	require.NoError(t, err)
	inAMinute := time.Now().Add(time.Minute)
	otherSecret, err := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{"id": 7, "exp": inAMinute.Unix()}).SignedString([]byte("other-secret"))
	require.NoError(t, err)
	unsigned, err := jwt.NewWithClaims(jwt.SigningMethodNone, jwt.MapClaims{"id": 7, "exp": inAMinute.Unix()}).SignedString(jwt.UnsafeAllowNoneSignatureType)
	require.NoError(t, err)

	for name, token := range map[string]string{
		"malformed":      "invalid",
		"without expiry": withoutExpiry,
		"expired":        signAccessToken(t, domain.Role{IsSuperAdmin: true}, time.Now().Add(-time.Second)),
		"other secret":   otherSecret,
		"unsigned":       unsigned,
	} {
		t.Run(name, func(t *testing.T) {
			called := false
			handler := restapi.CheckAuth(func(w http.ResponseWriter, r *http.Request) { called = true })
			req := httptest.NewRequest(http.MethodGet, "/profile", nil)
			req.Header.Set("Authorization", "Bearer "+token)
			w := httptest.NewRecorder()

			handler(w, req)

			assert.False(t, called)
			assert.Equal(t, http.StatusUnauthorized, w.Code)
		})
	}
}

func TestRequirePermission_SuperAdminReachesEveryRoute(t *testing.T) {
	router := newRouter(t)

	for _, path := range []string{"/products", "/wallets", "/transactions/statistics"} {
		_, reachedHandler := requestAs(t, router, domain.Role{IsSuperAdmin: true}, http.MethodGet, path)
		assert.True(t, reachedHandler, path)
	}
}

func TestRequireSuperAdmin_TrustsTheDatabaseInsteadOfTheToken(t *testing.T) {
	superAdmin := domain.Role{IsSuperAdmin: true}
	everyPermission := domain.Role{Permissions: superAdmin.EffectivePermissions()}
	tests := []struct {
		name       string
		tokenRole  domain.Role
		storedRole domain.Role
		storedErr  *domain.Error
		status     int
	}{
		{name: "super admin", tokenRole: superAdmin, storedRole: superAdmin, status: 0},
		{name: "demoted since the token was issued", tokenRole: superAdmin, storedRole: everyPermission, status: http.StatusForbidden},
		{name: "role with every permission", tokenRole: everyPermission, storedRole: everyPermission, status: http.StatusForbidden},
		{name: "deactivated", tokenRole: superAdmin, storedErr: &domain.Error{Type: domain.NotFound}, status: http.StatusUnauthorized},
		{name: "database failure", tokenRole: superAdmin, storedErr: &domain.Error{Type: domain.InternalServerError}, status: http.StatusInternalServerError},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			router := newRouterWithStoredUser(t, domain.User{Id: 7, Role: tt.storedRole}, tt.storedErr)
			for _, path := range []string{"/roles", "/users"} {
				status, _ := requestAs(t, router, tt.tokenRole, http.MethodGet, path)
				assert.Equal(t, tt.status, status, path)
			}
		})
	}
}
