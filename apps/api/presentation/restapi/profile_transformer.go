package restapi

import (
	"apps/api/domain"
	"encoding/json"
	apiContract "libs/api-contract"
	"net/http"
)

func GetProfileRequest(r *http.Request) (apiContract.ProfileRequest, error) {
	var profileRequest apiContract.ProfileRequest
	err := json.NewDecoder(r.Body).Decode(&profileRequest)
	return profileRequest, err
}

func ToProfileRequest(profileRequest apiContract.ProfileRequest) domain.ProfileRequest {
	return domain.ProfileRequest{
		Username: profileRequest.Username,
		Name:     profileRequest.Name,
	}
}

func ToApiProfile(user domain.User) apiContract.Profile {
	return apiContract.Profile{
		Id:          user.Id,
		Username:    user.Username,
		Name:        user.Name,
		CreatedAt:   user.CreatedAt,
		Role:        ToApiProfileRole(user.Role),
		Permissions: ToApiPermissions(user.Role.EffectivePermissions()),
	}
}

func ToApiProfileRole(role domain.Role) apiContract.ProfileRole {
	return apiContract.ProfileRole{
		Id:           role.Id,
		Name:         role.Name,
		IsSuperAdmin: role.IsSuperAdmin,
	}
}

func ToApiPermissions(permissions []domain.Permission) []apiContract.Permission {
	apiPermissions := []apiContract.Permission{}
	for _, permission := range permissions {
		apiPermissions = append(apiPermissions, apiContract.Permission(permission))
	}
	return apiPermissions
}
