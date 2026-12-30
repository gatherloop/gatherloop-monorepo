package restapi_test

import (
	"apps/api/domain"
	"apps/api/presentation/restapi"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/golang-jwt/jwt/v5"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestCheckAuth_PutsUserIdInContext(t *testing.T) {
	t.Setenv("JWT_SECRET", "test-secret")
	token, err := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{"id": 7, "username": "admin"}).SignedString([]byte("test-secret"))
	require.NoError(t, err)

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

func TestCheckAuth_RejectsInvalidToken(t *testing.T) {
	t.Setenv("JWT_SECRET", "test-secret")
	called := false
	handler := restapi.CheckAuth(func(w http.ResponseWriter, r *http.Request) { called = true })

	req := httptest.NewRequest(http.MethodGet, "/profile", nil)
	req.Header.Set("Authorization", "Bearer invalid")
	w := httptest.NewRecorder()
	handler(w, req)

	assert.False(t, called)
	assert.Equal(t, http.StatusUnauthorized, w.Code)
}

func TestRequirePermission_RejectsUsersThatCannotBeLoaded(t *testing.T) {
	inactive := newRouterAs(t, domain.User{}, &domain.Error{Type: domain.NotFound})
	status, _ := requestAs(t, inactive, http.MethodGet, "/products")
	assert.Equal(t, http.StatusUnauthorized, status)

	failing := newRouterAs(t, domain.User{}, &domain.Error{Type: domain.InternalServerError})
	status, _ = requestAs(t, failing, http.MethodGet, "/products")
	assert.Equal(t, http.StatusInternalServerError, status)
}

func TestRequirePermission_SuperAdminReachesEveryRoute(t *testing.T) {
	router := newRouterAs(t, domain.User{Id: 7, Role: domain.Role{IsSuperAdmin: true}}, nil)

	for _, path := range []string{"/products", "/wallets", "/transactions/statistics"} {
		_, reachedHandler := requestAs(t, router, http.MethodGet, path)
		assert.True(t, reachedHandler, path)
	}
}
