package restapi_test

import (
	"apps/api/data/mock"
	"apps/api/domain"
	"apps/api/presentation/restapi"
	"bytes"
	"encoding/base64"
	"encoding/json"
	apiContract "libs/api-contract"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
	"go.uber.org/mock/gomock"
	"golang.org/x/crypto/bcrypt"
)

func TestAuthHandler_Login(t *testing.T) {
	hashedPassword, _ := bcrypt.GenerateFromPassword([]byte("secret"), bcrypt.DefaultCost)

	tests := []struct {
		name           string
		body           string
		setupMock      func(r *mock.MockAuthRepoPort)
		expectedStatus int
	}{
		{
			name: "success",
			body: `{"username": "admin", "password": "secret"}`,
			setupMock: func(r *mock.MockAuthRepoPort) {
				r.EXPECT().GetUserByUsername(gomock.Any(), "admin").Return(domain.User{Id: 1, Username: "admin", Password: string(hashedPassword)}, nil)
				r.EXPECT().CreateRefreshToken(gomock.Any(), gomock.Any()).Return(nil)
			},
			expectedStatus: http.StatusOK,
		},
		{
			name:           "invalid JSON body",
			body:           `{invalid`,
			setupMock:      func(r *mock.MockAuthRepoPort) {},
			expectedStatus: http.StatusBadRequest,
		},
		{
			name: "user not found",
			body: `{"username": "unknown", "password": "secret"}`,
			setupMock: func(r *mock.MockAuthRepoPort) {
				r.EXPECT().GetUserByUsername(gomock.Any(), "unknown").Return(domain.User{}, &domain.Error{Type: domain.NotFound, Message: "user not found"})
			},
			expectedStatus: http.StatusNotFound,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			ctrl := gomock.NewController(t)
			defer ctrl.Finish()
			mockRepo := mock.NewMockAuthRepoPort(ctrl)
			tt.setupMock(mockRepo)
			handler := restapi.NewAuthHandler(domain.NewAuthUsecase(mockRepo))
			req := httptest.NewRequest(http.MethodPost, "/auth/login", bytes.NewBufferString(tt.body))
			req.Header.Set("Content-Type", "application/json")
			w := httptest.NewRecorder()
			handler.Login(w, req)
			assert.Equal(t, tt.expectedStatus, w.Code)
		})
	}
}

func TestAuthHandler_Logout(t *testing.T) {
	ctrl := gomock.NewController(t)
	defer ctrl.Finish()
	mockRepo := mock.NewMockAuthRepoPort(ctrl)
	handler := restapi.NewAuthHandler(domain.NewAuthUsecase(mockRepo))
	req := httptest.NewRequest(http.MethodPost, "/auth/logout", nil)
	w := httptest.NewRecorder()
	handler.Logout(w, req)
	assert.Equal(t, http.StatusOK, w.Code)
}

func cookiesByName(w *httptest.ResponseRecorder) map[string]*http.Cookie {
	cookies := map[string]*http.Cookie{}
	for _, cookie := range w.Result().Cookies() {
		cookies[cookie.Name] = cookie
	}
	return cookies
}

func TestAuthHandler_Login_RefreshTokenIsInTheBodyOnlyWhenAskedFor(t *testing.T) {
	password, _ := bcrypt.GenerateFromPassword([]byte("secret"), bcrypt.MinCost)
	role := domain.Role{Id: 2, Name: "Cashier", Permissions: []domain.Permission{domain.PermissionTransactionView}}

	for _, includeRefreshToken := range []bool{false, true} {
		mockRepo := mock.NewMockAuthRepoPort(gomock.NewController(t))
		mockRepo.EXPECT().GetUserByUsername(gomock.Any(), "kasir").Return(domain.User{Id: 1, Username: "kasir", Name: "Kasir ☕", Password: string(password), Role: role}, nil)
		mockRepo.EXPECT().CreateRefreshToken(gomock.Any(), gomock.Any()).Return(nil)
		body, _ := json.Marshal(map[string]any{"username": "kasir", "password": "secret", "includeRefreshToken": includeRefreshToken})
		w := httptest.NewRecorder()

		restapi.NewAuthHandler(domain.NewAuthUsecase(mockRepo)).Login(w, httptest.NewRequest(http.MethodPost, "/auth/login", bytes.NewReader(body)))

		cookies := cookiesByName(w)
		assert.True(t, cookies["Authorization"].HttpOnly)
		assert.True(t, cookies["RefreshToken"].HttpOnly)
		assert.False(t, cookies["UserInfo"].HttpOnly)

		decoded, err := base64.RawURLEncoding.DecodeString(cookies["UserInfo"].Value)
		require.NoError(t, err)
		var userInfo apiContract.UserInfo
		require.NoError(t, json.Unmarshal(decoded, &userInfo))
		assert.Equal(t, "Kasir ☕", userInfo.Name)
		assert.Equal(t, []apiContract.Permission{"transaction.view"}, userInfo.Permissions)

		var response apiContract.AuthLoginResponse
		require.NoError(t, json.Unmarshal(w.Body.Bytes(), &response))
		if includeRefreshToken {
			assert.Equal(t, cookies["RefreshToken"].Value, response.GetRefreshToken())
		} else {
			assert.NotContains(t, w.Body.String(), cookies["RefreshToken"].Value)
		}
	}
}

func TestAuthHandler_SessionCookiesFitTheBrowserLimit(t *testing.T) {
	password, _ := bcrypt.GenerateFromPassword([]byte("secret"), bcrypt.MinCost)
	everything := domain.Role{Name: "Manager", Permissions: domain.Role{IsSuperAdmin: true}.EffectivePermissions()}
	mockRepo := mock.NewMockAuthRepoPort(gomock.NewController(t))
	mockRepo.EXPECT().GetUserByUsername(gomock.Any(), gomock.Any()).Return(domain.User{Id: 1, Name: "Manager", Password: string(password), Role: everything}, nil)
	mockRepo.EXPECT().CreateRefreshToken(gomock.Any(), gomock.Any()).Return(nil)
	w := httptest.NewRecorder()

	restapi.NewAuthHandler(domain.NewAuthUsecase(mockRepo)).Login(w, httptest.NewRequest(http.MethodPost, "/auth/login", bytes.NewBufferString(`{"username": "a", "password": "secret"}`)))

	assert.Less(t, len(cookiesByName(w)["UserInfo"].String()), 4096)
	assert.Less(t, len(cookiesByName(w)["Authorization"].String()), 4096)
}

func TestAuthHandler_Refresh(t *testing.T) {
	active := domain.RefreshToken{Id: 5, UserId: 1, ExpiresAt: time.Now().Add(time.Hour)}
	sendAsCookie := func(r *http.Request) { r.AddCookie(&http.Cookie{Name: "RefreshToken", Value: "token"}) }
	sendAsHeader := func(r *http.Request) { r.Header.Set("X-Refresh-Token", "token") }

	for name, send := range map[string]func(*http.Request){"cookie": sendAsCookie, "header": sendAsHeader} {
		t.Run(name, func(t *testing.T) {
			mockRepo := mock.NewMockAuthRepoPort(gomock.NewController(t))
			mockRepo.EXPECT().GetRefreshTokenByHash(gomock.Any(), domain.HashRefreshToken("token")).Return(active, nil)
			mockRepo.EXPECT().GetUserById(gomock.Any(), int64(1)).Return(domain.User{Id: 1, Username: "admin", Role: domain.Role{IsSuperAdmin: true}}, nil)
			mockRepo.EXPECT().ExtendRefreshTokenById(gomock.Any(), int64(5), gomock.Any()).Return(nil)
			r := httptest.NewRequest(http.MethodPost, "/auth/refresh", nil)
			send(r)
			w := httptest.NewRecorder()

			restapi.NewAuthHandler(domain.NewAuthUsecase(mockRepo)).Refresh(w, r)

			assert.Equal(t, http.StatusOK, w.Code)
			assert.Len(t, w.Result().Cookies(), 3)
			var response apiContract.AuthRefreshResponse
			require.NoError(t, json.Unmarshal(w.Body.Bytes(), &response))
			assert.NotEmpty(t, response.Data)
			assert.True(t, response.UserInfo.Role.IsSuperAdmin)
			assert.Empty(t, response.UserInfo.Permissions)
		})
	}

	t.Run("an unknown token ends the session", func(t *testing.T) {
		mockRepo := mock.NewMockAuthRepoPort(gomock.NewController(t))
		mockRepo.EXPECT().GetRefreshTokenByHash(gomock.Any(), gomock.Any()).Return(domain.RefreshToken{}, &domain.Error{Type: domain.NotFound})
		w := httptest.NewRecorder()

		restapi.NewAuthHandler(domain.NewAuthUsecase(mockRepo)).Refresh(w, httptest.NewRequest(http.MethodPost, "/auth/refresh", nil))

		assert.Equal(t, http.StatusUnauthorized, w.Code)
		assert.Empty(t, cookiesByName(w)["RefreshToken"].Value)
	})

	t.Run("a database failure keeps the session", func(t *testing.T) {
		mockRepo := mock.NewMockAuthRepoPort(gomock.NewController(t))
		mockRepo.EXPECT().GetRefreshTokenByHash(gomock.Any(), gomock.Any()).Return(domain.RefreshToken{}, &domain.Error{Type: domain.InternalServerError})
		w := httptest.NewRecorder()

		restapi.NewAuthHandler(domain.NewAuthUsecase(mockRepo)).Refresh(w, httptest.NewRequest(http.MethodPost, "/auth/refresh", nil))

		assert.Equal(t, http.StatusInternalServerError, w.Code)
		assert.Empty(t, w.Result().Cookies())
	})
}

func TestAuthHandler_Logout_RevokesTheRefreshTokenAndClearsCookies(t *testing.T) {
	mockRepo := mock.NewMockAuthRepoPort(gomock.NewController(t))
	mockRepo.EXPECT().RevokeRefreshTokenByHash(gomock.Any(), domain.HashRefreshToken("token"), gomock.Any()).Return(nil)
	r := httptest.NewRequest(http.MethodGet, "/auth/logout", nil)
	r.AddCookie(&http.Cookie{Name: "RefreshToken", Value: "token"})
	w := httptest.NewRecorder()

	restapi.NewAuthHandler(domain.NewAuthUsecase(mockRepo)).Logout(w, r)

	assert.Equal(t, http.StatusOK, w.Code)
	cookies := cookiesByName(w)
	for _, name := range []string{"Authorization", "RefreshToken", "UserInfo"} {
		assert.Empty(t, cookies[name].Value, name)
		assert.True(t, cookies[name].Expires.Before(time.Now()), name)
	}
}
