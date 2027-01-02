package restapi

import (
	"apps/api/domain"
	"encoding/json"
	apiContract "libs/api-contract"
	"net/http"
	"strconv"

	"github.com/gorilla/mux"
)

func GetGameCategoryId(r *http.Request) (int64, error) {
	vars := mux.Vars(r)
	idParam := vars["gameCategoryId"]
	id, err := strconv.ParseInt(idParam, 10, 32)
	return id, err
}

func GetGameCategoryRequest(r *http.Request) (apiContract.GameCategoryRequest, error) {
	var gameCategoryRequest apiContract.GameCategoryRequest
	err := json.NewDecoder(r.Body).Decode(&gameCategoryRequest)
	return gameCategoryRequest, err
}

func ToApiGameCategory(gameCategory domain.GameCategory) apiContract.GameCategory {
	return apiContract.GameCategory{
		Id:        gameCategory.Id,
		Name:      gameCategory.Name,
		GameCount: gameCategory.GameCount,
		DeletedAt: gameCategory.DeletedAt,
		CreatedAt: gameCategory.CreatedAt,
	}
}

func ToGameCategory(gameCategoryRequest apiContract.GameCategoryRequest) domain.GameCategory {
	return domain.GameCategory{
		Name: gameCategoryRequest.Name,
	}
}
