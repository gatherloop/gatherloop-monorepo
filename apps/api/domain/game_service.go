package domain

import (
	"apps/api/utils"
	"context"
	"math"
	"unicode/utf8"
)

const (
	gameTitleMaxLength = 255
	gameMinComplexity  = 1
	gameMaxComplexity  = 5
)

type GameService struct {
	gameCategoryRepoPort GameCategoryRepoPort
}

func NewGameService(gameCategoryRepoPort GameCategoryRepoPort) GameService {
	return GameService{gameCategoryRepoPort: gameCategoryRepoPort}
}

func (service GameService) ValidateGame(ctx context.Context, game Game) *Error {
	titleLength := utf8.RuneCountInString(game.Title)
	hasOneDecimal := math.Round(game.Complexity*10)/10 == game.Complexity

	switch {
	case titleLength < 1 || titleLength > gameTitleMaxLength:
		return &Error{Type: BadRequest, Message: "game title must be between 1 and 255 characters"}
	case game.MinPlayers < 1:
		return &Error{Type: BadRequest, Message: "minimum players must be at least 1"}
	case game.MaxPlayers < game.MinPlayers:
		return &Error{Type: BadRequest, Message: "maximum players must not be below minimum players"}
	case game.MinPlayingMinutes < 1:
		return &Error{Type: BadRequest, Message: "minimum playing time must be at least 1 minute"}
	case game.MaxPlayingMinutes < game.MinPlayingMinutes:
		return &Error{Type: BadRequest, Message: "maximum playing time must not be below minimum playing time"}
	case game.MinAge < 0:
		return &Error{Type: BadRequest, Message: "minimum age must not be negative"}
	case game.Complexity < gameMinComplexity || game.Complexity > gameMaxComplexity || !hasOneDecimal:
		return &Error{Type: BadRequest, Message: "complexity must be between 1 and 5 with at most one decimal"}
	case game.ImageUrl != nil && !utils.IsValidHttpUrl(*game.ImageUrl):
		return &Error{Type: BadRequest, Message: "image url must be a valid http or https url"}
	}

	if _, err := service.gameCategoryRepoPort.GetGameCategoryById(ctx, game.CategoryId); err != nil {
		if err.Type == NotFound {
			return &Error{Type: BadRequest, Message: "game category does not exist"}
		}
		return err
	}

	return nil
}
