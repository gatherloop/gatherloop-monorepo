package domain

import (
	"context"
	"fmt"
	"strings"
)

type GameCategoryUsecase struct {
	gameCategoryRepoPort GameCategoryRepoPort
	gameCategoryService  GameCategoryService
}

func NewGameCategoryUsecase(gameCategoryRepoPort GameCategoryRepoPort, gameCategoryService GameCategoryService) GameCategoryUsecase {
	return GameCategoryUsecase{
		gameCategoryRepoPort: gameCategoryRepoPort,
		gameCategoryService:  gameCategoryService,
	}
}

func (usecase GameCategoryUsecase) GetGameCategoryList(ctx context.Context) ([]GameCategory, *Error) {
	return usecase.gameCategoryRepoPort.GetGameCategoryList(ctx)
}

func (usecase GameCategoryUsecase) GetGameCategoryById(ctx context.Context, id int64) (GameCategory, *Error) {
	return usecase.gameCategoryRepoPort.GetGameCategoryById(ctx, id)
}

func (usecase GameCategoryUsecase) CreateGameCategory(ctx context.Context, gameCategory GameCategory) (GameCategory, *Error) {
	gameCategory.Name = strings.TrimSpace(gameCategory.Name)
	if err := usecase.gameCategoryService.ValidateGameCategory(ctx, gameCategory, nil); err != nil {
		return GameCategory{}, err
	}
	return usecase.gameCategoryRepoPort.CreateGameCategory(ctx, gameCategory)
}

func (usecase GameCategoryUsecase) UpdateGameCategoryById(ctx context.Context, gameCategory GameCategory, id int64) (GameCategory, *Error) {
	if _, err := usecase.gameCategoryRepoPort.GetGameCategoryById(ctx, id); err != nil {
		return GameCategory{}, err
	}

	gameCategory.Name = strings.TrimSpace(gameCategory.Name)
	if err := usecase.gameCategoryService.ValidateGameCategory(ctx, gameCategory, &id); err != nil {
		return GameCategory{}, err
	}
	return usecase.gameCategoryRepoPort.UpdateGameCategoryById(ctx, gameCategory, id)
}

func (usecase GameCategoryUsecase) DeleteGameCategoryById(ctx context.Context, id int64) *Error {
	gameCategory, err := usecase.gameCategoryRepoPort.GetGameCategoryById(ctx, id)
	if err != nil {
		return err
	}
	if gameCategory.GameCount > 0 {
		return &Error{
			Type:    BadRequest,
			Message: fmt.Sprintf("game category still has %d game(s), move them to another category first", gameCategory.GameCount),
		}
	}
	return usecase.gameCategoryRepoPort.DeleteGameCategoryById(ctx, id)
}
