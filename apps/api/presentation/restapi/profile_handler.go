package restapi

import (
	"apps/api/domain"
	apiContract "libs/api-contract"
	"net/http"
)

type ProfileHandler struct {
	usecase domain.AuthUsecase
}

func NewProfileHandler(usecase domain.AuthUsecase) ProfileHandler {
	return ProfileHandler{usecase: usecase}
}

func (handler ProfileHandler) GetProfile(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	userId, ok := GetUserIdFromContext(ctx)
	if !ok {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.UNAUTHORIZED, Message: "Credential Error"})
		return
	}

	user, err := handler.usecase.GetProfile(ctx, userId)
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(err.Type), Message: err.Message})
		return
	}

	WriteResponse(w, apiContract.ProfileFindResponse{Data: ToApiProfile(user)})
}

func (handler ProfileHandler) UpdateProfile(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	userId, ok := GetUserIdFromContext(ctx)
	if !ok {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.UNAUTHORIZED, Message: "Credential Error"})
		return
	}

	profileRequest, err := GetProfileRequest(r)
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.BAD_REQUEST, Message: err.Error()})
		return
	}

	user, usecaseErr := handler.usecase.UpdateProfile(ctx, userId, ToProfileRequest(profileRequest))
	if usecaseErr != nil {
		WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(usecaseErr.Type), Message: usecaseErr.Message})
		return
	}

	WriteResponse(w, apiContract.ProfileUpdateResponse{Data: ToApiProfile(user)})
}
