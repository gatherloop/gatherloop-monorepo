package restapi

import (
	"apps/api/domain"
	"encoding/json"
	apiContract "libs/api-contract"
	"net/http"
	"strconv"

	"github.com/gorilla/mux"
)

func GetRoleId(r *http.Request) (int64, error) {
	return strconv.ParseInt(mux.Vars(r)["roleId"], 10, 32)
}

func GetRoleRequest(r *http.Request) (apiContract.RoleRequest, error) {
	var request apiContract.RoleRequest
	err := json.NewDecoder(r.Body).Decode(&request)
	return request, err
}

func ToApiRole(role domain.Role) apiContract.Role {
	return apiContract.Role{
		Id:           role.Id,
		Name:         role.Name,
		IsSuperAdmin: role.IsSuperAdmin,
		Permissions:  ToApiPermissions(role.EffectivePermissions()),
		CreatedAt:    role.CreatedAt,
	}
}

func ToRole(roleRequest apiContract.RoleRequest) domain.Role {
	permissions := []domain.Permission{}
	for _, permission := range roleRequest.Permissions {
		permissions = append(permissions, domain.Permission(permission))
	}
	return domain.Role{Name: roleRequest.Name, Permissions: permissions}
}
