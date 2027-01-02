package restapi

import (
	"apps/api/domain"
	"encoding/json"
	apiContract "libs/api-contract"
	"net/http"
	"strconv"

	"github.com/gorilla/mux"
)

func GetGameId(r *http.Request) (int64, error) {
	vars := mux.Vars(r)
	idParam := vars["gameId"]
	id, err := strconv.ParseInt(idParam, 10, 32)
	return id, err
}

func GetGameRequest(r *http.Request) (apiContract.GameRequest, error) {
	var gameRequest apiContract.GameRequest
	err := json.NewDecoder(r.Body).Decode(&gameRequest)
	return gameRequest, err
}

func ToApiGame(game domain.Game) apiContract.Game {
	return apiContract.Game{
		Id:                game.Id,
		Title:             game.Title,
		Description:       game.Description,
		ImageUrl:          game.ImageUrl,
		MinPlayers:        game.MinPlayers,
		MaxPlayers:        game.MaxPlayers,
		MinPlayingMinutes: game.MinPlayingMinutes,
		MaxPlayingMinutes: game.MaxPlayingMinutes,
		MinAge:            game.MinAge,
		Complexity:        game.Complexity,
		CreatedAt:         game.CreatedAt,
		DeletedAt:         game.DeletedAt,
		Category: apiContract.GameCategoryReference{
			Id:   game.Category.Id,
			Name: game.Category.Name,
		},
	}
}

func ToGame(gameRequest apiContract.GameRequest) domain.Game {
	return domain.Game{
		CategoryId:        gameRequest.CategoryId,
		Title:             gameRequest.Title,
		Description:       gameRequest.Description,
		ImageUrl:          gameRequest.ImageUrl,
		MinPlayers:        gameRequest.MinPlayers,
		MaxPlayers:        gameRequest.MaxPlayers,
		MinPlayingMinutes: gameRequest.MinPlayingMinutes,
		MaxPlayingMinutes: gameRequest.MaxPlayingMinutes,
		MinAge:            gameRequest.MinAge,
		Complexity:        gameRequest.Complexity,
	}
}
