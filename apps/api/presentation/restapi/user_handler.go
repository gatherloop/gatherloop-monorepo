package restapi

import (
	"apps/api/domain"
	apiContract "libs/api-contract"
	"net/http"
)

type UserHandler struct {
	usecase domain.UserUsecase
}

func NewUserHandler(usecase domain.UserUsecase) UserHandler {
	return UserHandler{usecase: usecase}
}

func (handler UserHandler) GetUserList(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	users, usecaseErr := handler.usecase.GetUserList(ctx)
	if usecaseErr != nil {
		WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(usecaseErr.Type), Message: usecaseErr.Message})
		return
	}

	apiUsers := []apiContract.User{}
	for _, user := range users {
		apiUsers = append(apiUsers, ToApiUser(user))
	}

	WriteResponse(w, apiContract.UserListResponse{Data: apiUsers})
}

func (handler UserHandler) GetUserById(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	id, err := GetUserId(r)
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.BAD_REQUEST, Message: err.Error()})
		return
	}

	user, usecaseErr := handler.usecase.GetUserById(ctx, id)
	if usecaseErr != nil {
		WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(usecaseErr.Type), Message: usecaseErr.Message})
		return
	}

	WriteResponse(w, apiContract.UserFindByIdResponse{Data: ToApiUser(user)})
}

func (handler UserHandler) CreateUser(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	userRequest, err := GetUserCreateRequest(r)
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.BAD_REQUEST, Message: err.Error()})
		return
	}

	user, usecaseErr := handler.usecase.CreateUser(ctx, ToUserCreateRequest(userRequest), userRequest.Password)
	if usecaseErr != nil {
		WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(usecaseErr.Type), Message: usecaseErr.Message})
		return
	}

	WriteResponse(w, apiContract.UserCreateResponse{Data: ToApiUser(user)})
}

func (handler UserHandler) UpdateUserById(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	id, err := GetUserId(r)
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.BAD_REQUEST, Message: err.Error()})
		return
	}

	userRequest, err := GetUserUpdateRequest(r)
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.BAD_REQUEST, Message: err.Error()})
		return
	}

	user, usecaseErr := handler.usecase.UpdateUserById(ctx, ToUserUpdateRequest(userRequest), id)
	if usecaseErr != nil {
		WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(usecaseErr.Type), Message: usecaseErr.Message})
		return
	}

	WriteResponse(w, apiContract.UserUpdateByIdResponse{Data: ToApiUser(user)})
}

func (handler UserHandler) ResetUserPasswordById(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	id, err := GetUserId(r)
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.BAD_REQUEST, Message: err.Error()})
		return
	}

	passwordRequest, err := GetUserPasswordRequest(r)
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.BAD_REQUEST, Message: err.Error()})
		return
	}

	usecaseErr := handler.usecase.ResetUserPasswordById(ctx, passwordRequest.Password, id)
	if usecaseErr != nil {
		WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(usecaseErr.Type), Message: usecaseErr.Message})
		return
	}

	WriteResponse(w, apiContract.SuccessResponse{Success: true})
}

func (handler UserHandler) DeactivateUserById(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	id, err := GetUserId(r)
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.BAD_REQUEST, Message: err.Error()})
		return
	}

	usecaseErr := handler.usecase.DeactivateUserById(ctx, id)
	if usecaseErr != nil {
		WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(usecaseErr.Type), Message: usecaseErr.Message})
		return
	}

	WriteResponse(w, apiContract.SuccessResponse{Success: true})
}
