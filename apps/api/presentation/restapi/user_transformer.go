package restapi

import (
	"apps/api/domain"
	"encoding/json"
	apiContract "libs/api-contract"
	"net/http"
	"strconv"

	"github.com/gorilla/mux"
)

func GetUserId(r *http.Request) (int64, error) {
	return strconv.ParseInt(mux.Vars(r)["userId"], 10, 32)
}

func GetUserCreateRequest(r *http.Request) (apiContract.UserCreateRequest, error) {
	var request apiContract.UserCreateRequest
	err := json.NewDecoder(r.Body).Decode(&request)
	return request, err
}

func GetUserUpdateRequest(r *http.Request) (apiContract.UserUpdateRequest, error) {
	var request apiContract.UserUpdateRequest
	err := json.NewDecoder(r.Body).Decode(&request)
	return request, err
}

func GetUserPasswordRequest(r *http.Request) (apiContract.UserPasswordRequest, error) {
	var request apiContract.UserPasswordRequest
	err := json.NewDecoder(r.Body).Decode(&request)
	return request, err
}

func ToApiUser(user domain.User) apiContract.User {
	return apiContract.User{
		Id:        user.Id,
		Username:  user.Username,
		Name:      user.Name,
		Role:      ToApiProfileRole(user.Role),
		CreatedAt: user.CreatedAt,
	}
}

func ToUserCreateRequest(request apiContract.UserCreateRequest) domain.UserRequest {
	return domain.UserRequest{Username: request.Username, Name: request.Name, RoleId: request.RoleId}
}

func ToUserUpdateRequest(request apiContract.UserUpdateRequest) domain.UserRequest {
	return domain.UserRequest{Username: request.Username, Name: request.Name, RoleId: request.RoleId}
}
