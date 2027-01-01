package restapi

import (
	"apps/api/domain"
	apiContract "libs/api-contract"
	"net/http"
)

type OperationalHoursHandler struct {
	usecase domain.OperationalHoursUsecase
}

func NewOperationalHoursHandler(usecase domain.OperationalHoursUsecase) OperationalHoursHandler {
	return OperationalHoursHandler{usecase: usecase}
}

func (handler OperationalHoursHandler) GetOperationalHours(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	schedule, status, err := handler.usecase.GetOperationalHours(ctx)
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(err.Type), Message: err.Message})
		return
	}

	WriteResponse(w, apiContract.OperationalHoursResponse{Data: ToApiOperationalHours(schedule, status)})
}

func (handler OperationalHoursHandler) UpdateOperationalHours(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	request, requestErr := GetOperationalHoursRequest(r)
	if requestErr != nil {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.BAD_REQUEST, Message: requestErr.Error()})
		return
	}

	schedule, status, err := handler.usecase.UpdateOperationalHours(ctx, ToOperationalSchedule(request))
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(err.Type), Message: err.Message})
		return
	}

	WriteResponse(w, apiContract.OperationalHoursResponse{Data: ToApiOperationalHours(schedule, status)})
}
