package domain

import (
	"context"
	"strings"
)

type GameUsecase struct {
	gameRepoPort GameRepoPort
	gameService  GameService
}

func NewGameUsecase(gameRepoPort GameRepoPort, gameService GameService) GameUsecase {
	return GameUsecase{gameRepoPort: gameRepoPort, gameService: gameService}
}

func (usecase GameUsecase) GetGameList(ctx context.Context, query string, sortBy SortBy, order Order, skip int, limit int) ([]Game, int64, *Error) {
	games, err := usecase.gameRepoPort.GetGameList(ctx, query, sortBy, order, skip, limit)
	if err != nil {
		return []Game{}, 0, err
	}

	total, err := usecase.gameRepoPort.GetGameListTotal(ctx, query)
	if err != nil {
		return []Game{}, 0, err
	}

	return games, total, nil
}

func (usecase GameUsecase) GetGameById(ctx context.Context, id int64) (Game, *Error) {
	return usecase.gameRepoPort.GetGameById(ctx, id)
}

func (usecase GameUsecase) CreateGame(ctx context.Context, game Game) (Game, *Error) {
	game = trimGame(game)
	if err := usecase.gameService.ValidateGame(ctx, game); err != nil {
		return Game{}, err
	}
	return usecase.gameRepoPort.CreateGame(ctx, game)
}

func (usecase GameUsecase) UpdateGameById(ctx context.Context, game Game, id int64) (Game, *Error) {
	if _, err := usecase.gameRepoPort.GetGameById(ctx, id); err != nil {
		return Game{}, err
	}

	game = trimGame(game)
	if err := usecase.gameService.ValidateGame(ctx, game); err != nil {
		return Game{}, err
	}
	return usecase.gameRepoPort.UpdateGameById(ctx, game, id)
}

func (usecase GameUsecase) DeleteGameById(ctx context.Context, id int64) *Error {
	if _, err := usecase.gameRepoPort.GetGameById(ctx, id); err != nil {
		return err
	}
	return usecase.gameRepoPort.DeleteGameById(ctx, id)
}

func trimGame(game Game) Game {
	game.Title = strings.TrimSpace(game.Title)
	game.Description = strings.TrimSpace(game.Description)
	if game.ImageUrl != nil {
		imageUrl := strings.TrimSpace(*game.ImageUrl)
		game.ImageUrl = &imageUrl
		if imageUrl == "" {
			game.ImageUrl = nil
		}
	}
	return game
}
