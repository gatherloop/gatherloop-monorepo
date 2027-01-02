package restapi

import (
	"apps/api/domain"
	apiContract "libs/api-contract"
	"net/http"
)

type GameCategoryHandler struct {
	usecase domain.GameCategoryUsecase
}

func NewGameCategoryHandler(usecase domain.GameCategoryUsecase) GameCategoryHandler {
	return GameCategoryHandler{usecase: usecase}
}

func (handler GameCategoryHandler) GetGameCategoryList(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	gameCategories, err := handler.usecase.GetGameCategoryList(ctx)
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(err.Type), Message: err.Message})
		return
	}

	apiGameCategories := []apiContract.GameCategory{}
	for _, gameCategory := range gameCategories {
		apiGameCategories = append(apiGameCategories, ToApiGameCategory(gameCategory))
	}

	WriteResponse(w, apiContract.GameCategoryListResponse{Data: apiGameCategories})
}

func (handler GameCategoryHandler) GetGameCategoryById(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	id, err := GetGameCategoryId(r)
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.BAD_REQUEST, Message: err.Error()})
		return
	}

	gameCategory, usecaseErr := handler.usecase.GetGameCategoryById(ctx, id)
	if usecaseErr != nil {
		WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(usecaseErr.Type), Message: usecaseErr.Message})
		return
	}

	WriteResponse(w, apiContract.GameCategoryFindByIdResponse{Data: ToApiGameCategory(gameCategory)})
}

func (handler GameCategoryHandler) CreateGameCategory(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	gameCategoryRequest, err := GetGameCategoryRequest(r)
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.BAD_REQUEST, Message: err.Error()})
		return
	}

	gameCategory, usecaseErr := handler.usecase.CreateGameCategory(ctx, ToGameCategory(gameCategoryRequest))
	if usecaseErr != nil {
		WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(usecaseErr.Type), Message: usecaseErr.Message})
		return
	}

	WriteResponse(w, apiContract.GameCategoryCreateResponse{Data: ToApiGameCategory(gameCategory)})
}

func (handler GameCategoryHandler) UpdateGameCategoryById(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	id, err := GetGameCategoryId(r)
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.BAD_REQUEST, Message: err.Error()})
		return
	}

	gameCategoryRequest, err := GetGameCategoryRequest(r)
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.BAD_REQUEST, Message: err.Error()})
		return
	}

	gameCategory, usecaseErr := handler.usecase.UpdateGameCategoryById(ctx, ToGameCategory(gameCategoryRequest), id)

	if usecaseErr != nil {
		WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(usecaseErr.Type), Message: usecaseErr.Message})
		return
	}

	WriteResponse(w, apiContract.GameCategoryUpdateByIdResponse{Data: ToApiGameCategory(gameCategory)})
}

func (handler GameCategoryHandler) DeleteGameCategoryById(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	id, err := GetGameCategoryId(r)
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.BAD_REQUEST, Message: err.Error()})
		return
	}

	if err := handler.usecase.DeleteGameCategoryById(ctx, id); err != nil {
		WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(err.Type), Message: err.Message})
		return
	}

	WriteResponse(w, apiContract.SuccessResponse{Success: true})
}
