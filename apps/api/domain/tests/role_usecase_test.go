package domain_test

import (
	"apps/api/data/mock"
	"apps/api/domain"
	"context"
	"testing"

	"github.com/stretchr/testify/assert"
	"go.uber.org/mock/gomock"
)

func runInTransaction(ctx context.Context, callback func(context.Context) *domain.Error) *domain.Error {
	return callback(ctx)
}

func newRoleRepo(t *testing.T) *mock.MockRoleRepoPort {
	repo := mock.NewMockRoleRepoPort(gomock.NewController(t))
	repo.EXPECT().BeginTransaction(gomock.Any(), gomock.Any()).DoAndReturn(runInTransaction).AnyTimes()
	return repo
}

var notFound = &domain.Error{Type: domain.NotFound}

func TestPermissionModules_ListViewFirst(t *testing.T) {
	for _, module := range domain.PermissionModules {
		assert.Equal(t, module.View, module.Permissions[0], module.Name)
	}
}

func TestNormalizePermissions(t *testing.T) {
	tests := []struct {
		name      string
		requested []domain.Permission
		expected  []domain.Permission
	}{
		{name: "adds the view of the module", requested: []domain.Permission{domain.PermissionProductCreate}, expected: []domain.Permission{domain.PermissionProductView, domain.PermissionProductCreate}},
		{name: "removes duplicates and sorts by catalogue", requested: []domain.Permission{domain.PermissionProductCreate, domain.PermissionTransactionView, domain.PermissionProductView, domain.PermissionProductCreate}, expected: []domain.Permission{domain.PermissionTransactionView, domain.PermissionProductView, domain.PermissionProductCreate}},
		{name: "allows a role without access", requested: nil, expected: []domain.Permission{}},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			permissions, err := domain.NormalizePermissions(tt.requested)
			assert.Nil(t, err)
			assert.Equal(t, tt.expected, permissions)
		})
	}

	_, err := domain.NormalizePermissions([]domain.Permission{domain.PermissionProductView, "prodct.view"})
	assert.Equal(t, &domain.Error{Type: domain.BadRequest, Message: "unknown permission: prodct.view"}, err)
}

func TestRoleUsecase_CreateRole(t *testing.T) {
	repo := newRoleRepo(t)
	expected := domain.Role{Name: "Cashier", Permissions: []domain.Permission{domain.PermissionProductView, domain.PermissionProductCreate}}
	repo.EXPECT().GetRoleByName(gomock.Any(), "Cashier").Return(domain.Role{}, notFound)
	repo.EXPECT().CreateRole(gomock.Any(), expected).Return(domain.Role{Id: 2, Name: "Cashier"}, nil)

	role, err := domain.NewRoleUsecase(repo).CreateRole(context.Background(), domain.Role{Name: " Cashier ", IsSuperAdmin: true, Permissions: []domain.Permission{domain.PermissionProductCreate}})

	assert.Nil(t, err)
	assert.Equal(t, int64(2), role.Id)
}

func TestRoleUsecase_CreateRole_Rejects(t *testing.T) {
	t.Run("a blank name", func(t *testing.T) {
		_, err := domain.NewRoleUsecase(newRoleRepo(t)).CreateRole(context.Background(), domain.Role{Name: " "})
		assert.Equal(t, domain.BadRequest, err.Type)
	})
	t.Run("an unknown permission", func(t *testing.T) {
		_, err := domain.NewRoleUsecase(newRoleRepo(t)).CreateRole(context.Background(), domain.Role{Name: "Cashier", Permissions: []domain.Permission{"nope"}})
		assert.Equal(t, domain.BadRequest, err.Type)
	})
	t.Run("a name in use", func(t *testing.T) {
		repo := newRoleRepo(t)
		repo.EXPECT().GetRoleByName(gomock.Any(), "Cashier").Return(domain.Role{Id: 2}, nil)
		_, err := domain.NewRoleUsecase(repo).CreateRole(context.Background(), domain.Role{Name: "Cashier"})
		assert.Equal(t, "role name already exists", err.Message)
	})
}

func TestRoleUsecase_UpdateRoleById_KeepsItsOwnName(t *testing.T) {
	repo := newRoleRepo(t)
	repo.EXPECT().GetRoleByIdForUpdate(gomock.Any(), int64(2)).Return(domain.Role{Id: 2}, nil)
	repo.EXPECT().GetRoleByName(gomock.Any(), "Cashier").Return(domain.Role{Id: 2}, nil)
	repo.EXPECT().UpdateRoleById(gomock.Any(), gomock.Any(), int64(2)).Return(domain.Role{Id: 2}, nil)

	_, err := domain.NewRoleUsecase(repo).UpdateRoleById(context.Background(), domain.Role{Name: "Cashier"}, 2)

	assert.Nil(t, err)
}

func TestRoleUsecase_SuperAdminRoleIsLocked(t *testing.T) {
	repo := newRoleRepo(t)
	repo.EXPECT().GetRoleByIdForUpdate(gomock.Any(), int64(1)).Return(domain.Role{Id: 1, IsSuperAdmin: true}, nil).Times(2)
	usecase := domain.NewRoleUsecase(repo)

	_, updateErr := usecase.UpdateRoleById(context.Background(), domain.Role{Name: "Other"}, 1)
	deleteErr := usecase.DeleteRoleById(context.Background(), 1)

	assert.Equal(t, domain.BadRequest, updateErr.Type)
	assert.Equal(t, domain.BadRequest, deleteErr.Type)
}

func TestRoleUsecase_DeleteRoleById(t *testing.T) {
	for _, userCount := range []int64{0, 2} {
		repo := newRoleRepo(t)
		repo.EXPECT().GetRoleByIdForUpdate(gomock.Any(), int64(2)).Return(domain.Role{Id: 2}, nil)
		repo.EXPECT().CountActiveUsersByRoleId(gomock.Any(), int64(2)).Return(userCount, nil)
		if userCount == 0 {
			repo.EXPECT().DeleteRoleById(gomock.Any(), int64(2)).Return(nil)
		}

		err := domain.NewRoleUsecase(repo).DeleteRoleById(context.Background(), 2)

		if userCount == 0 {
			assert.Nil(t, err)
		} else {
			assert.Equal(t, &domain.Error{Type: domain.BadRequest, Message: "role is still assigned to 2 user(s)"}, err)
		}
	}
}
