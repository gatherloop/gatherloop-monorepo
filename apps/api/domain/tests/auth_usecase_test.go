package domain_test

import (
	"apps/api/data/mock"
	"apps/api/domain"
	"context"
	"testing"

	"github.com/stretchr/testify/assert"
	"go.uber.org/mock/gomock"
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
