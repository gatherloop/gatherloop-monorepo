package restapi_test

import (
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
