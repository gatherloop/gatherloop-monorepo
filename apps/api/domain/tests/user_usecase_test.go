package domain_test

import (
	"apps/api/data/mock"
	"apps/api/domain"
	"context"
	"strings"
	"testing"

	"github.com/stretchr/testify/assert"
	"go.uber.org/mock/gomock"
	"golang.org/x/crypto/bcrypt"
)

var superAdminRole = domain.Role{Id: 1, IsSuperAdmin: true}
var cashierRole = domain.Role{Id: 2}

func newUserUsecase(t *testing.T) (domain.UserUsecase, *mock.MockUserRepoPort) {
	ctrl := gomock.NewController(t)
	users := mock.NewMockUserRepoPort(ctrl)
	users.EXPECT().BeginTransaction(gomock.Any(), gomock.Any()).DoAndReturn(runInTransaction).AnyTimes()
	roles := mock.NewMockRoleRepoPort(ctrl)
	roles.EXPECT().GetRoleById(gomock.Any(), int64(1)).Return(superAdminRole, nil).AnyTimes()
	roles.EXPECT().GetRoleById(gomock.Any(), int64(2)).Return(cashierRole, nil).AnyTimes()
	roles.EXPECT().GetRoleById(gomock.Any(), int64(99)).Return(domain.Role{}, notFound).AnyTimes()
	return domain.NewUserUsecase(users, roles), users
}

func TestUserUsecase_CreateUser_StoresAHashedPassword(t *testing.T) {
	usecase, users := newUserUsecase(t)
	users.EXPECT().GetUserByUsername(gomock.Any(), "kasir").Return(domain.User{}, notFound)
	users.EXPECT().CreateUser(gomock.Any(), gomock.Any()).DoAndReturn(func(_ context.Context, user domain.User) (int64, *domain.Error) {
		assert.Equal(t, "Kasir", user.Name)
		assert.Equal(t, cashierRole, user.Role)
		assert.NoError(t, bcrypt.CompareHashAndPassword([]byte(user.Password), []byte("password")))
		return 5, nil
	})
	users.EXPECT().GetUserById(gomock.Any(), int64(5)).Return(domain.User{Id: 5}, nil)

	user, err := usecase.CreateUser(context.Background(), domain.UserRequest{Username: " kasir ", Name: " Kasir ", RoleId: 2}, "password")

	assert.Nil(t, err)
	assert.Equal(t, int64(5), user.Id)
}

func TestUserUsecase_CreateUser_Rejects(t *testing.T) {
	valid := domain.UserRequest{Username: "kasir", Name: "Kasir", RoleId: 2}
	tests := []struct {
		name     string
		request  domain.UserRequest
		password string
		taken    bool
		message  string
	}{
		{name: "blank username", request: domain.UserRequest{Username: " ", Name: "Kasir", RoleId: 2}, password: "password", message: "username and name are required"},
		{name: "short password", request: valid, password: "1234567", message: "password must be 8 to 72 characters"},
		{name: "long password", request: valid, password: strings.Repeat("a", 73), message: "password must be 8 to 72 characters"},
		{name: "unknown role", request: domain.UserRequest{Username: "kasir", Name: "Kasir", RoleId: 99}, password: "password", message: "role not found"},
		{name: "taken username", request: valid, password: "password", taken: true, message: "username already taken"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			usecase, users := newUserUsecase(t)
			if tt.taken {
				users.EXPECT().GetUserByUsername(gomock.Any(), "kasir").Return(domain.User{Id: 3}, nil)
			}

			_, err := usecase.CreateUser(context.Background(), tt.request, tt.password)

			assert.Equal(t, &domain.Error{Type: domain.BadRequest, Message: tt.message}, err)
		})
	}
}

func TestUserUsecase_LastSuperAdminIsProtected(t *testing.T) {
	demote := func(usecase domain.UserUsecase) *domain.Error {
		_, err := usecase.UpdateUserById(context.Background(), domain.UserRequest{Username: "admin", Name: "Admin", RoleId: 2}, 7)
		return err
	}
	deactivate := func(usecase domain.UserUsecase) *domain.Error {
		return usecase.DeactivateUserById(context.Background(), 7)
	}

	for name, action := range map[string]func(domain.UserUsecase) *domain.Error{"demote": demote, "deactivate": deactivate} {
		t.Run(name+" the last one", func(t *testing.T) {
			usecase, users := newUserUsecase(t)
			users.EXPECT().GetUserById(gomock.Any(), int64(7)).Return(domain.User{Id: 7, Role: superAdminRole}, nil)
			users.EXPECT().GetActiveSuperAdminIdsForUpdate(gomock.Any()).Return([]int64{7}, nil)

			assert.Equal(t, &domain.Error{Type: domain.BadRequest, Message: "the last super admin cannot be demoted or deactivated"}, action(usecase))
		})

		t.Run(name+" one of several", func(t *testing.T) {
			usecase, users := newUserUsecase(t)
			users.EXPECT().GetUserById(gomock.Any(), int64(7)).Return(domain.User{Id: 7, Role: superAdminRole}, nil).AnyTimes()
			users.EXPECT().GetActiveSuperAdminIdsForUpdate(gomock.Any()).Return([]int64{7, 8}, nil)
			if name == "demote" {
				users.EXPECT().GetUserByUsername(gomock.Any(), "admin").Return(domain.User{Id: 7}, nil)
				users.EXPECT().UpdateUserById(gomock.Any(), gomock.Any(), int64(7)).Return(nil)
				users.EXPECT().UpdateUserRoleById(gomock.Any(), int64(2), int64(7)).Return(nil)
			} else {
				users.EXPECT().DeactivateUserById(gomock.Any(), int64(7), gomock.Any()).Return(nil)
				users.EXPECT().RevokeRefreshTokensByUserId(gomock.Any(), int64(7), gomock.Any()).Return(nil)
			}

			assert.Nil(t, action(usecase))
		})
	}
}

func TestUserUsecase_ResetUserPasswordById_EndsTheSessions(t *testing.T) {
	usecase, users := newUserUsecase(t)
	gomock.InOrder(
		users.EXPECT().GetUserById(gomock.Any(), int64(5)).Return(domain.User{Id: 5}, nil),
		users.EXPECT().UpdateUserPasswordById(gomock.Any(), gomock.Any(), int64(5)).DoAndReturn(func(_ context.Context, hash string, _ int64) *domain.Error {
			assert.NoError(t, bcrypt.CompareHashAndPassword([]byte(hash), []byte("new-password")))
			return nil
		}),
		users.EXPECT().RevokeRefreshTokensByUserId(gomock.Any(), int64(5), gomock.Any()).Return(nil),
	)

	assert.Nil(t, usecase.ResetUserPasswordById(context.Background(), "new-password", 5))
}
