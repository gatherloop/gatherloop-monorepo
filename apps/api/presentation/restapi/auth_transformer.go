package restapi

import (
	"apps/api/domain"
	"encoding/json"
	apiContract "libs/api-contract"
	"net/http"
)

func GetLoginRequest(r *http.Request) (apiContract.AuthLoginRequest, error) {
	var loginRequest apiContract.AuthLoginRequest
	err := json.NewDecoder(r.Body).Decode(&loginRequest)
	return loginRequest, err
}

func ToLoginRequest(loginRequest apiContract.AuthLoginRequest) domain.LoginRequest {
	return domain.LoginRequest{
		Username: loginRequest.Username,
		Password: loginRequest.Password,
	}
}

func GetRefreshToken(r *http.Request) string {
	if token := r.Header.Get("X-Refresh-Token"); token != "" {
		return token
	}
	if cookie, err := r.Cookie(refreshTokenCookie); err == nil {
		return cookie.Value
	}
	return ""
}

func ToApiUserInfo(user domain.User) apiContract.UserInfo {
	permissions := []apiContract.Permission{}
	if !user.Role.IsSuperAdmin {
		permissions = ToApiPermissions(user.Role.EffectivePermissions())
	}

	return apiContract.UserInfo{
		Id:          user.Id,
		Username:    user.Username,
		Name:        user.Name,
		Role:        ToApiProfileRole(user.Role),
		Permissions: permissions,
	}
}
