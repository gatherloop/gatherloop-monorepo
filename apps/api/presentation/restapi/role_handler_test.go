package restapi_test

import (
	"apps/api/data/mock"
	"apps/api/domain"
	"apps/api/presentation/restapi"
	"context"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gorilla/mux"
	"github.com/stretchr/testify/assert"
	"go.uber.org/mock/gomock"
)

func runInTransaction(ctx context.Context, callback func(context.Context) *domain.Error) *domain.Error {
	return callback(ctx)
}

func TestRoleHandler(t *testing.T) {
	cashier := domain.Role{Id: 2, Name: "Cashier", Permissions: []domain.Permission{domain.PermissionProductView}}
	notFound := &domain.Error{Type: domain.NotFound, Message: "record not found"}
	repo := mock.NewMockRoleRepoPort(gomock.NewController(t))
	repo.EXPECT().BeginTransaction(gomock.Any(), gomock.Any()).DoAndReturn(runInTransaction).AnyTimes()
	repo.EXPECT().GetRoleList(gomock.Any()).Return([]domain.Role{{Id: 1, IsSuperAdmin: true}, cashier}, nil).AnyTimes()
	repo.EXPECT().GetRoleById(gomock.Any(), int64(2)).Return(cashier, nil).AnyTimes()
	repo.EXPECT().GetRoleById(gomock.Any(), int64(9)).Return(domain.Role{}, notFound).AnyTimes()
	repo.EXPECT().GetRoleByIdForUpdate(gomock.Any(), int64(2)).Return(cashier, nil).AnyTimes()
	repo.EXPECT().GetRoleByName(gomock.Any(), "Cashier").Return(domain.Role{}, notFound).AnyTimes()
	repo.EXPECT().CreateRole(gomock.Any(), gomock.Any()).Return(cashier, nil).AnyTimes()
	repo.EXPECT().UpdateRoleById(gomock.Any(), gomock.Any(), int64(2)).Return(cashier, nil).AnyTimes()
	repo.EXPECT().CountActiveUsersByRoleId(gomock.Any(), int64(2)).Return(int64(0), nil).AnyTimes()
	repo.EXPECT().DeleteRoleById(gomock.Any(), int64(2)).Return(nil).AnyTimes()
	handler := restapi.NewRoleHandler(domain.NewRoleUsecase(repo))
	body := `{"name": "Cashier", "permissions": ["product.view"]}`

	tests := []struct {
		name    string
		handle  http.HandlerFunc
		roleId  string
		body    string
		status  int
		snippet string
	}{
		{"list", handler.GetRoleList, "", "", http.StatusOK, `"permissions":["product.view"]`},
		{"find", handler.GetRoleById, "2", "", http.StatusOK, `"name":"Cashier"`},
		{"find unknown", handler.GetRoleById, "9", "", http.StatusNotFound, "not found"},
		{"find with invalid id", handler.GetRoleById, "x", "", http.StatusBadRequest, ""},
		{"create", handler.CreateRole, "", body, http.StatusOK, `"id":2`},
		{"create with unknown permission", handler.CreateRole, "", `{"name": "Cashier", "permissions": ["prodct.view"]}`, http.StatusBadRequest, "prodct.view"},
		{"create with malformed body", handler.CreateRole, "", `{`, http.StatusBadRequest, ""},
		{"update", handler.UpdateRoleById, "2", body, http.StatusOK, `"id":2`},
		{"delete", handler.DeleteRoleById, "2", "", http.StatusOK, `"success":true`},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			r := mux.SetURLVars(httptest.NewRequest(http.MethodPost, "/roles", strings.NewReader(tt.body)), map[string]string{"roleId": tt.roleId})
			w := httptest.NewRecorder()

			tt.handle(w, r)

			assert.Equal(t, tt.status, w.Code)
			assert.Contains(t, w.Body.String(), tt.snippet)
		})
	}
}
