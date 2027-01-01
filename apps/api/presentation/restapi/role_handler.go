package restapi

import (
	"apps/api/domain"
	apiContract "libs/api-contract"
	"net/http"
)

type RoleHandler struct {
	usecase domain.RoleUsecase
}

func NewRoleHandler(usecase domain.RoleUsecase) RoleHandler {
	return RoleHandler{usecase: usecase}
}

func (handler RoleHandler) GetRoleList(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	roles, usecaseErr := handler.usecase.GetRoleList(ctx)
	if usecaseErr != nil {
		WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(usecaseErr.Type), Message: usecaseErr.Message})
		return
	}

	apiRoles := []apiContract.Role{}
	for _, role := range roles {
		apiRoles = append(apiRoles, ToApiRole(role))
	}

	WriteResponse(w, apiContract.RoleListResponse{Data: apiRoles})
}

func (handler RoleHandler) GetRoleById(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	id, err := GetRoleId(r)
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.BAD_REQUEST, Message: err.Error()})
		return
	}

	role, usecaseErr := handler.usecase.GetRoleById(ctx, id)
	if usecaseErr != nil {
		WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(usecaseErr.Type), Message: usecaseErr.Message})
		return
	}

	WriteResponse(w, apiContract.RoleFindByIdResponse{Data: ToApiRole(role)})
}

func (handler RoleHandler) CreateRole(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	roleRequest, err := GetRoleRequest(r)
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.BAD_REQUEST, Message: err.Error()})
		return
	}

	role, usecaseErr := handler.usecase.CreateRole(ctx, ToRole(roleRequest))
	if usecaseErr != nil {
		WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(usecaseErr.Type), Message: usecaseErr.Message})
		return
	}

	WriteResponse(w, apiContract.RoleCreateResponse{Data: ToApiRole(role)})
}

func (handler RoleHandler) UpdateRoleById(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	id, err := GetRoleId(r)
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.BAD_REQUEST, Message: err.Error()})
		return
	}

	roleRequest, err := GetRoleRequest(r)
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.BAD_REQUEST, Message: err.Error()})
		return
	}

	role, usecaseErr := handler.usecase.UpdateRoleById(ctx, ToRole(roleRequest), id)
	if usecaseErr != nil {
		WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(usecaseErr.Type), Message: usecaseErr.Message})
		return
	}

	WriteResponse(w, apiContract.RoleUpdateByIdResponse{Data: ToApiRole(role)})
}

func (handler RoleHandler) DeleteRoleById(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	id, err := GetRoleId(r)
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.BAD_REQUEST, Message: err.Error()})
		return
	}

	usecaseErr := handler.usecase.DeleteRoleById(ctx, id)
	if usecaseErr != nil {
		WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(usecaseErr.Type), Message: usecaseErr.Message})
		return
	}

	WriteResponse(w, apiContract.SuccessResponse{Success: true})
}
