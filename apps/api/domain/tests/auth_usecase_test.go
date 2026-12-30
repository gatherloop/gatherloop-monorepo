package domain_test

import (
	"apps/api/data/mock"
	"apps/api/domain"
	"context"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"go.uber.org/mock/gomock"
	"golang.org/x/crypto/bcrypt"
)

func TestAuthUsecase_GetProfile(t *testing.T) {
	tests := []struct {
		name          string
		setupMock     func(r *mock.MockAuthRepoPort)
		expectedUser  domain.User
		expectedError *domain.Error
	}{
		{
			name: "success",
			setupMock: func(r *mock.MockAuthRepoPort) {
				r.EXPECT().GetUserById(gomock.Any(), int64(1)).Return(domain.User{Id: 1, Username: "admin", Name: "Admin"}, nil)
			},
			expectedUser: domain.User{Id: 1, Username: "admin", Name: "Admin"},
		},
		{
			name: "not found",
			setupMock: func(r *mock.MockAuthRepoPort) {
				r.EXPECT().GetUserById(gomock.Any(), int64(1)).Return(domain.User{}, &domain.Error{Type: domain.NotFound})
			},
			expectedError: &domain.Error{Type: domain.NotFound},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			ctrl := gomock.NewController(t)
			defer ctrl.Finish()
			mockRepo := mock.NewMockAuthRepoPort(ctrl)
			tt.setupMock(mockRepo)
			usecase := domain.NewAuthUsecase(mockRepo)

			user, err := usecase.GetProfile(context.Background(), 1)

			assert.Equal(t, tt.expectedError, err)
			assert.Equal(t, tt.expectedUser, user)
		})
	}
}

func TestAuthUsecase_UpdateProfile(t *testing.T) {
	request := domain.ProfileRequest{Username: "newadmin", Name: "New Admin"}

	tests := []struct {
		name          string
		request       domain.ProfileRequest
		setupMock     func(r *mock.MockAuthRepoPort)
		expectedUser  domain.User
		expectedError *domain.Error
	}{
		{
			name:    "success with new username",
			request: request,
			setupMock: func(r *mock.MockAuthRepoPort) {
				r.EXPECT().GetUserByUsername(gomock.Any(), "newadmin").Return(domain.User{}, &domain.Error{Type: domain.NotFound})
				r.EXPECT().UpdateUserById(gomock.Any(), domain.User{Username: "newadmin", Name: "New Admin"}, int64(1)).Return(nil)
				r.EXPECT().GetUserById(gomock.Any(), int64(1)).Return(domain.User{Id: 1, Username: "newadmin", Name: "New Admin"}, nil)
			},
			expectedUser: domain.User{Id: 1, Username: "newadmin", Name: "New Admin"},
		},
		{
			name:    "success keeping own username",
			request: request,
			setupMock: func(r *mock.MockAuthRepoPort) {
				r.EXPECT().GetUserByUsername(gomock.Any(), "newadmin").Return(domain.User{Id: 1, Username: "newadmin"}, nil)
				r.EXPECT().UpdateUserById(gomock.Any(), gomock.Any(), int64(1)).Return(nil)
				r.EXPECT().GetUserById(gomock.Any(), int64(1)).Return(domain.User{Id: 1, Username: "newadmin", Name: "New Admin"}, nil)
			},
			expectedUser: domain.User{Id: 1, Username: "newadmin", Name: "New Admin"},
		},
		{
			name:    "username taken by another user",
			request: request,
			setupMock: func(r *mock.MockAuthRepoPort) {
				r.EXPECT().GetUserByUsername(gomock.Any(), "newadmin").Return(domain.User{Id: 2, Username: "newadmin"}, nil)
			},
			expectedError: &domain.Error{Type: domain.BadRequest, Message: "username already taken"},
		},
		{
			name:          "empty fields",
			request:       domain.ProfileRequest{Username: "", Name: ""},
			setupMock:     func(r *mock.MockAuthRepoPort) {},
			expectedError: &domain.Error{Type: domain.BadRequest, Message: "username and name are required"},
		},
		{
			name:    "lookup error",
			request: request,
			setupMock: func(r *mock.MockAuthRepoPort) {
				r.EXPECT().GetUserByUsername(gomock.Any(), "newadmin").Return(domain.User{}, &domain.Error{Type: domain.InternalServerError})
			},
			expectedError: &domain.Error{Type: domain.InternalServerError},
		},
		{
			name:    "update error",
			request: request,
			setupMock: func(r *mock.MockAuthRepoPort) {
				r.EXPECT().GetUserByUsername(gomock.Any(), "newadmin").Return(domain.User{}, &domain.Error{Type: domain.NotFound})
				r.EXPECT().UpdateUserById(gomock.Any(), gomock.Any(), int64(1)).Return(&domain.Error{Type: domain.InternalServerError})
			},
			expectedError: &domain.Error{Type: domain.InternalServerError},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			ctrl := gomock.NewController(t)
			defer ctrl.Finish()
			mockRepo := mock.NewMockAuthRepoPort(ctrl)
			tt.setupMock(mockRepo)
			usecase := domain.NewAuthUsecase(mockRepo)

			user, err := usecase.UpdateProfile(context.Background(), 1, tt.request)

			assert.Equal(t, tt.expectedError, err)
			assert.Equal(t, tt.expectedUser, user)
		})
	}
}

func TestAuthUsecase_Authorize(t *testing.T) {
	cashier := domain.User{Id: 1, Role: domain.Role{Permissions: []domain.Permission{domain.PermissionTransactionCreate}}}

	tests := []struct {
		name          string
		user          domain.User
		repoError     *domain.Error
		anyOf         []domain.Permission
		expectedError *domain.Error
	}{
		{name: "one of the permissions is granted", user: cashier, anyOf: []domain.Permission{domain.PermissionProductView, domain.PermissionTransactionCreate}},
		{name: "super admin", user: domain.User{Role: domain.Role{IsSuperAdmin: true}}, anyOf: []domain.Permission{domain.PermissionProductView}},
		{name: "not granted", user: cashier, anyOf: []domain.Permission{domain.PermissionProductView}, expectedError: &domain.Error{Type: domain.Forbidden, Message: "you don't have access to this feature"}},
		{name: "inactive user", repoError: &domain.Error{Type: domain.NotFound}, anyOf: []domain.Permission{domain.PermissionProductView}, expectedError: &domain.Error{Type: domain.Unauthorized, Message: "user is not active"}},
		{name: "repository failure", repoError: &domain.Error{Type: domain.InternalServerError}, anyOf: []domain.Permission{domain.PermissionProductView}, expectedError: &domain.Error{Type: domain.InternalServerError}},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			mockRepo := mock.NewMockAuthRepoPort(gomock.NewController(t))
			mockRepo.EXPECT().GetUserById(gomock.Any(), int64(1)).Return(tt.user, tt.repoError)

			err := domain.NewAuthUsecase(mockRepo).Authorize(context.Background(), 1, tt.anyOf)

			assert.Equal(t, tt.expectedError, err)
		})
	}
}

func TestAuthUsecase_Login(t *testing.T) {
	password, _ := bcrypt.GenerateFromPassword([]byte("secret"), bcrypt.MinCost)
	deletedAt := time.Now()
	wrongCredential := &domain.Error{Type: domain.BadRequest, Message: "wrong credential"}

	t.Run("stores only the hash of the refresh token", func(t *testing.T) {
		mockRepo := mock.NewMockAuthRepoPort(gomock.NewController(t))
		mockRepo.EXPECT().GetUserByUsername(gomock.Any(), "admin").Return(domain.User{Id: 1, Password: string(password)}, nil)
		var stored domain.RefreshToken
		mockRepo.EXPECT().CreateRefreshToken(gomock.Any(), gomock.Any()).DoAndReturn(func(_ context.Context, refreshToken domain.RefreshToken) *domain.Error {
			stored = refreshToken
			return nil
		})

		session, err := domain.NewAuthUsecase(mockRepo).Login(context.Background(), domain.LoginRequest{Username: "admin", Password: "secret"})

		assert.Nil(t, err)
		assert.NotEmpty(t, session.AccessToken)
		assert.Equal(t, int64(1), stored.UserId)
		assert.Equal(t, domain.HashRefreshToken(session.RefreshToken), stored.TokenHash)
		assert.WithinDuration(t, time.Now().Add(domain.RefreshTokenLifetime), stored.ExpiresAt, time.Minute)
	})

	rejected := []struct {
		name     string
		user     domain.User
		password string
	}{
		{name: "wrong password", user: domain.User{Id: 1, Password: string(password)}, password: "other"},
		{name: "deactivated user", user: domain.User{Id: 1, Password: string(password), DeletedAt: &deletedAt}, password: "secret"},
	}
	for _, tt := range rejected {
		t.Run(tt.name, func(t *testing.T) {
			mockRepo := mock.NewMockAuthRepoPort(gomock.NewController(t))
			mockRepo.EXPECT().GetUserByUsername(gomock.Any(), "admin").Return(tt.user, nil)

			session, err := domain.NewAuthUsecase(mockRepo).Login(context.Background(), domain.LoginRequest{Username: "admin", Password: tt.password})

			assert.Equal(t, wrongCredential, err)
			assert.Empty(t, session)
		})
	}
}

func TestAuthUsecase_RefreshSession(t *testing.T) {
	now := time.Now()
	active := domain.RefreshToken{Id: 5, UserId: 1, ExpiresAt: now.Add(time.Hour)}
	expired := &domain.Error{Type: domain.Unauthorized, Message: "session expired"}
	databaseError := &domain.Error{Type: domain.InternalServerError}

	t.Run("returns the current user and extends the token", func(t *testing.T) {
		mockRepo := mock.NewMockAuthRepoPort(gomock.NewController(t))
		mockRepo.EXPECT().GetRefreshTokenByHash(gomock.Any(), domain.HashRefreshToken("token")).Return(active, nil)
		mockRepo.EXPECT().GetUserById(gomock.Any(), int64(1)).Return(domain.User{Id: 1, Name: "Renamed"}, nil)
		mockRepo.EXPECT().ExtendRefreshTokenById(gomock.Any(), int64(5), gomock.Any()).Return(nil)

		session, err := domain.NewAuthUsecase(mockRepo).RefreshSession(context.Background(), "token")

		assert.Nil(t, err)
		assert.NotEmpty(t, session.AccessToken)
		assert.Equal(t, "token", session.RefreshToken)
		assert.Equal(t, "Renamed", session.User.Name)
		assert.WithinDuration(t, now.Add(domain.RefreshTokenLifetime), session.RefreshExpiresAt, time.Minute)
	})

	rejected := []struct {
		name          string
		refreshToken  domain.RefreshToken
		tokenError    *domain.Error
		userError     *domain.Error
		expectedError *domain.Error
	}{
		{name: "unknown token", tokenError: &domain.Error{Type: domain.NotFound}, expectedError: expired},
		{name: "expired token", refreshToken: domain.RefreshToken{ExpiresAt: now.Add(-time.Second)}, expectedError: expired},
		{name: "revoked token", refreshToken: domain.RefreshToken{ExpiresAt: now.Add(time.Hour), RevokedAt: &now}, expectedError: expired},
		{name: "deactivated user", refreshToken: active, userError: &domain.Error{Type: domain.NotFound}, expectedError: expired},
		{name: "token lookup failure", tokenError: databaseError, expectedError: databaseError},
		{name: "user lookup failure", refreshToken: active, userError: databaseError, expectedError: databaseError},
	}
	for _, tt := range rejected {
		t.Run(tt.name, func(t *testing.T) {
			mockRepo := mock.NewMockAuthRepoPort(gomock.NewController(t))
			mockRepo.EXPECT().GetRefreshTokenByHash(gomock.Any(), gomock.Any()).Return(tt.refreshToken, tt.tokenError)
			if tt.userError != nil {
				mockRepo.EXPECT().GetUserById(gomock.Any(), int64(1)).Return(domain.User{}, tt.userError)
			}

			_, err := domain.NewAuthUsecase(mockRepo).RefreshSession(context.Background(), "token")

			assert.Equal(t, tt.expectedError, err)
		})
	}
}

func TestAuthUsecase_Logout(t *testing.T) {
	mockRepo := mock.NewMockAuthRepoPort(gomock.NewController(t))
	mockRepo.EXPECT().RevokeRefreshTokenByHash(gomock.Any(), domain.HashRefreshToken("token"), gomock.Any()).Return(nil)
	usecase := domain.NewAuthUsecase(mockRepo)

	assert.Nil(t, usecase.Logout(context.Background(), "token"))
	assert.Nil(t, usecase.Logout(context.Background(), ""))
}
