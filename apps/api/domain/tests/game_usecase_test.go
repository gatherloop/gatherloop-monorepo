package domain_test

import (
	"apps/api/data/mock"
	"apps/api/domain"
	"context"
	"strings"
	"testing"

	"github.com/stretchr/testify/assert"
	"go.uber.org/mock/gomock"
)

func newGame(change func(game *domain.Game)) domain.Game {
	imageUrl := "https://example.com/coup.png"
	game := domain.Game{
		CategoryId:        2,
		Title:             "Coup",
		Description:       "Bluff your way to power",
		ImageUrl:          &imageUrl,
		MinPlayers:        2,
		MaxPlayers:        6,
		MinPlayingMinutes: 10,
		MaxPlayingMinutes: 15,
		MinAge:            10,
		Complexity:        1.4,
	}
	if change != nil {
		change(&game)
	}
	return game
}

func newGameUsecase(t *testing.T) (domain.GameUsecase, *mock.MockGameRepoPort, *mock.MockGameCategoryRepoPort) {
	ctrl := gomock.NewController(t)
	gameRepo := mock.NewMockGameRepoPort(ctrl)
	gameCategoryRepo := mock.NewMockGameCategoryRepoPort(ctrl)
	return domain.NewGameUsecase(gameRepo, domain.NewGameService(gameCategoryRepo)), gameRepo, gameCategoryRepo
}

func TestGameUsecase_GetGameList(t *testing.T) {
	t.Run("returns the page and the total", func(t *testing.T) {
		usecase, gameRepo, _ := newGameUsecase(t)
		gameRepo.EXPECT().GetGameList(gomock.Any(), "co", domain.CreatedAt, domain.Descending, 10, 5).Return([]domain.Game{newGame(nil)}, nil)
		gameRepo.EXPECT().GetGameListTotal(gomock.Any(), "co").Return(int64(11), nil)

		games, total, err := usecase.GetGameList(context.Background(), "co", domain.CreatedAt, domain.Descending, 10, 5)

		assert.Nil(t, err)
		assert.Len(t, games, 1)
		assert.Equal(t, int64(11), total)
	})

	t.Run("fails when the total fails", func(t *testing.T) {
		usecase, gameRepo, _ := newGameUsecase(t)
		gameRepo.EXPECT().GetGameList(gomock.Any(), "", domain.CreatedAt, domain.Descending, 0, 0).Return(nil, nil)
		gameRepo.EXPECT().GetGameListTotal(gomock.Any(), "").Return(int64(0), &domain.Error{Type: domain.InternalServerError})

		_, _, err := usecase.GetGameList(context.Background(), "", domain.CreatedAt, domain.Descending, 0, 0)

		assert.Equal(t, domain.InternalServerError, err.Type)
	})
}

func TestGameUsecase_CreateGame_AcceptsAndNormalizes(t *testing.T) {
	blank := "  "
	paddedUrl := " https://example.com/coup.png "
	tests := []struct {
		name     string
		input    domain.Game
		expected domain.Game
	}{
		{"a complete game", newGame(nil), newGame(nil)},
		{
			"trims texts",
			newGame(func(game *domain.Game) {
				game.Title, game.Description, game.ImageUrl = " Coup ", " Bluff your way to power\n", &paddedUrl
			}),
			newGame(nil),
		},
		{
			"a blank image as no image",
			newGame(func(game *domain.Game) { game.ImageUrl = &blank }),
			newGame(func(game *domain.Game) { game.ImageUrl = nil }),
		},
	}
	for name, change := range map[string]func(game *domain.Game){
		"the lowest values": func(game *domain.Game) {
			game.MinPlayers, game.MaxPlayers, game.MinPlayingMinutes, game.MaxPlayingMinutes, game.MinAge, game.Complexity = 1, 1, 1, 1, 0, 1
		},
		"the highest complexity":    func(game *domain.Game) { game.Complexity = 5 },
		"an empty description":      func(game *domain.Game) { game.Description = "" },
		"a title of 255 characters": func(game *domain.Game) { game.Title = strings.Repeat("é", 255) },
	} {
		tests = append(tests, struct {
			name     string
			input    domain.Game
			expected domain.Game
		}{name, newGame(change), newGame(change)})
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			usecase, gameRepo, gameCategoryRepo := newGameUsecase(t)
			gameCategoryRepo.EXPECT().GetGameCategoryById(gomock.Any(), int64(2)).Return(domain.GameCategory{Id: 2}, nil)
			gameRepo.EXPECT().CreateGame(gomock.Any(), tt.expected).Return(tt.expected, nil)

			_, err := usecase.CreateGame(context.Background(), tt.input)

			assert.Nil(t, err)
		})
	}
}

func TestGameUsecase_CreateGame_AcceptsEveryComplexityWithOneDecimal(t *testing.T) {
	for tenths := 10; tenths <= 50; tenths++ {
		usecase, gameRepo, gameCategoryRepo := newGameUsecase(t)
		gameCategoryRepo.EXPECT().GetGameCategoryById(gomock.Any(), gomock.Any()).Return(domain.GameCategory{}, nil)
		gameRepo.EXPECT().CreateGame(gomock.Any(), gomock.Any()).Return(domain.Game{}, nil)

		_, err := usecase.CreateGame(context.Background(), newGame(func(game *domain.Game) { game.Complexity = float64(tenths) / 10 }))

		assert.Nil(t, err, tenths)
	}
}

func TestGameUsecase_CreateGame_Rejects(t *testing.T) {
	invalidUrl := "coup.png"
	scriptUrl := "javascript:alert(1)"
	tests := map[string]func(game *domain.Game){
		"a blank title":                      func(game *domain.Game) { game.Title = "  " },
		"a title of 256 characters":          func(game *domain.Game) { game.Title = strings.Repeat("a", 256) },
		"no players":                         func(game *domain.Game) { game.MinPlayers = 0 },
		"maximum players below minimum":      func(game *domain.Game) { game.MaxPlayers = 1 },
		"no playing time":                    func(game *domain.Game) { game.MinPlayingMinutes = 0 },
		"maximum playing time below minimum": func(game *domain.Game) { game.MaxPlayingMinutes = 9 },
		"a negative age":                     func(game *domain.Game) { game.MinAge = -1 },
		"complexity below 1":                 func(game *domain.Game) { game.Complexity = 0.9 },
		"complexity above 5":                 func(game *domain.Game) { game.Complexity = 5.1 },
		"complexity with two decimals":       func(game *domain.Game) { game.Complexity = 2.25 },
		"a relative image url":               func(game *domain.Game) { game.ImageUrl = &invalidUrl },
		"an image url that is not http":      func(game *domain.Game) { game.ImageUrl = &scriptUrl },
	}

	for name, change := range tests {
		t.Run(name, func(t *testing.T) {
			usecase, _, _ := newGameUsecase(t)

			_, err := usecase.CreateGame(context.Background(), newGame(change))

			assert.Equal(t, domain.BadRequest, err.Type)
		})
	}
}

func TestGameUsecase_CreateGame_ChecksTheCategory(t *testing.T) {
	tests := []struct {
		name         string
		categoryErr  domain.ErrorType
		expectedType domain.ErrorType
	}{
		{"missing category is a bad request", domain.NotFound, domain.BadRequest},
		{"other errors are kept", domain.InternalServerError, domain.InternalServerError},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			usecase, _, gameCategoryRepo := newGameUsecase(t)
			gameCategoryRepo.EXPECT().GetGameCategoryById(gomock.Any(), int64(2)).Return(domain.GameCategory{}, &domain.Error{Type: tt.categoryErr})

			_, err := usecase.CreateGame(context.Background(), newGame(nil))

			assert.Equal(t, tt.expectedType, err.Type)
		})
	}
}

func TestGameUsecase_UpdateGameById(t *testing.T) {
	t.Run("success", func(t *testing.T) {
		usecase, gameRepo, gameCategoryRepo := newGameUsecase(t)
		gameRepo.EXPECT().GetGameById(gomock.Any(), int64(1)).Return(newGame(nil), nil)
		gameCategoryRepo.EXPECT().GetGameCategoryById(gomock.Any(), int64(2)).Return(domain.GameCategory{Id: 2}, nil)
		gameRepo.EXPECT().UpdateGameById(gomock.Any(), newGame(nil), int64(1)).Return(newGame(nil), nil)

		_, err := usecase.UpdateGameById(context.Background(), newGame(nil), 1)

		assert.Nil(t, err)
	})

	t.Run("rejects invalid values", func(t *testing.T) {
		usecase, gameRepo, _ := newGameUsecase(t)
		gameRepo.EXPECT().GetGameById(gomock.Any(), int64(1)).Return(newGame(nil), nil)

		_, err := usecase.UpdateGameById(context.Background(), newGame(func(game *domain.Game) { game.MaxPlayers = 1 }), 1)

		assert.Equal(t, domain.BadRequest, err.Type)
	})

	t.Run("not found", func(t *testing.T) {
		usecase, gameRepo, _ := newGameUsecase(t)
		gameRepo.EXPECT().GetGameById(gomock.Any(), int64(99)).Return(domain.Game{}, &domain.Error{Type: domain.NotFound})

		_, err := usecase.UpdateGameById(context.Background(), newGame(nil), 99)

		assert.Equal(t, domain.NotFound, err.Type)
	})
}

func TestGameUsecase_DeleteGameById(t *testing.T) {
	t.Run("success", func(t *testing.T) {
		usecase, gameRepo, _ := newGameUsecase(t)
		gameRepo.EXPECT().GetGameById(gomock.Any(), int64(1)).Return(newGame(nil), nil)
		gameRepo.EXPECT().DeleteGameById(gomock.Any(), int64(1)).Return(nil)

		assert.Nil(t, usecase.DeleteGameById(context.Background(), 1))
	})

	t.Run("not found", func(t *testing.T) {
		usecase, gameRepo, _ := newGameUsecase(t)
		gameRepo.EXPECT().GetGameById(gomock.Any(), int64(99)).Return(domain.Game{}, &domain.Error{Type: domain.NotFound})

		assert.Equal(t, domain.NotFound, usecase.DeleteGameById(context.Background(), 99).Type)
	})
}
