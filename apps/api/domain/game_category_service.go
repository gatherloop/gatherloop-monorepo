package domain

import (
	"context"
	"strings"
	"unicode/utf8"
)

const gameCategoryNameMaxLength = 100

type GameCategoryService struct {
	gameCategoryRepoPort GameCategoryRepoPort
}

func NewGameCategoryService(gameCategoryRepoPort GameCategoryRepoPort) GameCategoryService {
	return GameCategoryService{gameCategoryRepoPort: gameCategoryRepoPort}
}

func (service GameCategoryService) ValidateGameCategory(ctx context.Context, gameCategory GameCategory, excludeId *int64) *Error {
	nameLength := utf8.RuneCountInString(gameCategory.Name)
	if nameLength < 1 || nameLength > gameCategoryNameMaxLength {
		return &Error{Type: BadRequest, Message: "game category name must be between 1 and 100 characters"}
	}

	gameCategories, err := service.gameCategoryRepoPort.GetGameCategoryList(ctx)
	if err != nil {
		return err
	}
	for _, existing := range gameCategories {
		isSameCategory := excludeId != nil && existing.Id == *excludeId
		if !isSameCategory && strings.EqualFold(existing.Name, gameCategory.Name) {
			return &Error{Type: BadRequest, Message: "game category name already exists"}
		}
	}

	return nil
}
