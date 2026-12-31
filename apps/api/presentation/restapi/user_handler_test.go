package restapi_test

import (
	"apps/api/data/mock"
	"apps/api/domain"
	"apps/api/presentation/restapi"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gorilla/mux"
	"github.com/stretchr/testify/assert"
	"go.uber.org/mock/gomock"
)

func TestUserHandler(t *testing.T) {
	cashier := domain.Role{Id: 2, Name: "Cashier"}
	kasir := domain.User{Id: 5, Username: "kasir", Name: "Kasir", Password: "stored-hash", Role: cashier}
	notFound := &domain.Error{Type: domain.NotFound, Message: "record not found"}
	ctrl := gomock.NewController(t)
	roles := mock.NewMockRoleRepoPort(ctrl)
	roles.EXPECT().GetRoleById(gomock.Any(), int64(2)).Return(cashier, nil).AnyTimes()
	users := mock.NewMockUserRepoPort(ctrl)
	users.EXPECT().BeginTransaction(gomock.Any(), gomock.Any()).DoAndReturn(runInTransaction).AnyTimes()
	users.EXPECT().GetUserList(gomock.Any()).Return([]domain.User{kasir}, nil).AnyTimes()
	users.EXPECT().GetUserById(gomock.Any(), int64(5)).Return(kasir, nil).AnyTimes()
	users.EXPECT().GetUserById(gomock.Any(), int64(9)).Return(domain.User{}, notFound).AnyTimes()
	users.EXPECT().GetUserByUsername(gomock.Any(), "kasir").Return(domain.User{}, notFound).AnyTimes()
	users.EXPECT().CreateUser(gomock.Any(), gomock.Any()).Return(int64(5), nil).AnyTimes()
	users.EXPECT().UpdateUserById(gomock.Any(), gomock.Any(), int64(5)).Return(nil).AnyTimes()
	users.EXPECT().UpdateUserRoleById(gomock.Any(), int64(2), int64(5)).Return(nil).AnyTimes()
	users.EXPECT().UpdateUserPasswordById(gomock.Any(), gomock.Any(), int64(5)).Return(nil).AnyTimes()
	users.EXPECT().DeactivateUserById(gomock.Any(), int64(5), gomock.Any()).Return(nil).AnyTimes()
	users.EXPECT().RevokeRefreshTokensByUserId(gomock.Any(), int64(5), gomock.Any()).Return(nil).AnyTimes()
	handler := restapi.NewUserHandler(domain.NewUserUsecase(users, roles))

	tests := []struct {
		name    string
		handle  http.HandlerFunc
		userId  string
		body    string
		status  int
		snippet string
	}{
		{"list", handler.GetUserList, "", "", http.StatusOK, `"username":"kasir"`},
		{"find", handler.GetUserById, "5", "", http.StatusOK, `"name":"Cashier"`},
		{"find unknown", handler.GetUserById, "9", "", http.StatusNotFound, "not found"},
		{"find with invalid id", handler.GetUserById, "x", "", http.StatusBadRequest, ""},
		{"create", handler.CreateUser, "", `{"username": "kasir", "name": "Kasir", "roleId": 2, "password": "password"}`, http.StatusOK, `"id":5`},
		{"create with short password", handler.CreateUser, "", `{"username": "kasir", "name": "Kasir", "roleId": 2, "password": "short"}`, http.StatusBadRequest, "8 to 72"},
		{"create without role", handler.CreateUser, "", `{"username": "kasir", "name": "Kasir", "password": "password"}`, http.StatusBadRequest, "roleId"},
		{"update", handler.UpdateUserById, "5", `{"username": "kasir", "name": "Kasir", "roleId": 2}`, http.StatusOK, `"id":5`},
		{"reset password", handler.ResetUserPasswordById, "5", `{"password": "new-password"}`, http.StatusOK, `"success":true`},
		{"deactivate", handler.DeactivateUserById, "5", "", http.StatusOK, `"success":true`},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			r := mux.SetURLVars(httptest.NewRequest(http.MethodPost, "/users", strings.NewReader(tt.body)), map[string]string{"userId": tt.userId})
			w := httptest.NewRecorder()

			tt.handle(w, r)

			assert.Equal(t, tt.status, w.Code)
			assert.Contains(t, w.Body.String(), tt.snippet)
			assert.NotContains(t, w.Body.String(), "stored-hash")
		})
	}
}
