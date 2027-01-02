package restapi

import (
	"apps/api/domain"
	apiContract "libs/api-contract"
	"net/http"
)

type GameHandler struct {
	usecase domain.GameUsecase
}

func NewGameHandler(usecase domain.GameUsecase) GameHandler {
	return GameHandler{usecase: usecase}
}

func (handler GameHandler) GetGameList(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	query := GetQuery(r)
	sortBy := GetSortBy(r)
	order := GetOrder(r)

	skip, err := GetSkip(r)
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.BAD_REQUEST, Message: err.Error()})
		return
	}

	limit, err := GetLimit(r)
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.BAD_REQUEST, Message: err.Error()})
		return
	}

	games, total, usecaseErr := handler.usecase.GetGameList(ctx, query, sortBy, order, skip, limit)
	if usecaseErr != nil {
		WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(usecaseErr.Type), Message: usecaseErr.Message})
		return
	}

	apiGames := []apiContract.Game{}
	for _, game := range games {
		apiGames = append(apiGames, ToApiGame(game))
	}

	WriteResponse(w, apiContract.GameListResponse{Data: apiGames, Meta: apiContract.MetaPage{Total: total}})
}

func (handler GameHandler) GetGameById(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	id, err := GetGameId(r)
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.BAD_REQUEST, Message: err.Error()})
		return
	}

	game, usecaseErr := handler.usecase.GetGameById(ctx, id)
	if usecaseErr != nil {
		WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(usecaseErr.Type), Message: usecaseErr.Message})
		return
	}

	WriteResponse(w, apiContract.GameFindByIdResponse{Data: ToApiGame(game)})
}

func (handler GameHandler) CreateGame(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	gameRequest, err := GetGameRequest(r)
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.BAD_REQUEST, Message: err.Error()})
		return
	}

	game, usecaseErr := handler.usecase.CreateGame(ctx, ToGame(gameRequest))
	if usecaseErr != nil {
		WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(usecaseErr.Type), Message: usecaseErr.Message})
		return
	}

	WriteResponse(w, apiContract.GameCreateResponse{Data: ToApiGame(game)})
}

func (handler GameHandler) UpdateGameById(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	id, err := GetGameId(r)
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.BAD_REQUEST, Message: err.Error()})
		return
	}

	gameRequest, err := GetGameRequest(r)
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.BAD_REQUEST, Message: err.Error()})
		return
	}

	game, usecaseErr := handler.usecase.UpdateGameById(ctx, ToGame(gameRequest), id)
	if usecaseErr != nil {
		WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(usecaseErr.Type), Message: usecaseErr.Message})
		return
	}

	WriteResponse(w, apiContract.GameUpdateByIdResponse{Data: ToApiGame(game)})
}

func (handler GameHandler) DeleteGameById(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	id, err := GetGameId(r)
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.BAD_REQUEST, Message: err.Error()})
		return
	}

	if err := handler.usecase.DeleteGameById(ctx, id); err != nil {
		WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(err.Type), Message: err.Message})
		return
	}

	WriteResponse(w, apiContract.SuccessResponse{Success: true})
}
