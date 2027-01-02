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

var existingGameCategories = []domain.GameCategory{
	{Id: 1, Name: "Adu Strategi"},
	{Id: 2, Name: "Adu Bohong"},
}

func newGameCategoryUsecase(t *testing.T) (domain.GameCategoryUsecase, *mock.MockGameCategoryRepoPort) {
	repo := mock.NewMockGameCategoryRepoPort(gomock.NewController(t))
	return domain.NewGameCategoryUsecase(repo, domain.NewGameCategoryService(repo)), repo
}

func TestGameCategoryUsecase_GetGameCategoryList(t *testing.T) {
	usecase, repo := newGameCategoryUsecase(t)
	repo.EXPECT().GetGameCategoryList(gomock.Any()).Return(existingGameCategories, nil)

	gameCategories, err := usecase.GetGameCategoryList(context.Background())

	assert.Nil(t, err)
	assert.Equal(t, existingGameCategories, gameCategories)
}

func TestGameCategoryUsecase_CreateGameCategory(t *testing.T) {
	tests := []struct {
		name         string
		input        string
		expectedName string
		isRejected   bool
	}{
		{name: "trims the name", input: "  Adu Keberuntungan ", expectedName: "Adu Keberuntungan"},
		{name: "accepts 100 characters", input: strings.Repeat("é", 100), expectedName: strings.Repeat("é", 100)},
		{name: "rejects a blank name", input: "   ", isRejected: true},
		{name: "rejects 101 characters", input: strings.Repeat("a", 101), isRejected: true},
		{name: "rejects a duplicate ignoring case", input: "adu strategi", isRejected: true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			usecase, repo := newGameCategoryUsecase(t)
			repo.EXPECT().GetGameCategoryList(gomock.Any()).Return(existingGameCategories, nil).AnyTimes()
			if !tt.isRejected {
				expected := domain.GameCategory{Name: tt.expectedName}
				repo.EXPECT().CreateGameCategory(gomock.Any(), expected).Return(expected, nil)
			}

			gameCategory, err := usecase.CreateGameCategory(context.Background(), domain.GameCategory{Name: tt.input})

			if tt.isRejected {
				assert.Equal(t, domain.BadRequest, err.Type)
				return
			}
			assert.Nil(t, err)
			assert.Equal(t, tt.expectedName, gameCategory.Name)
		})
	}
}

func TestGameCategoryUsecase_CreateGameCategory_ListError(t *testing.T) {
	usecase, repo := newGameCategoryUsecase(t)
	repo.EXPECT().GetGameCategoryList(gomock.Any()).Return(nil, &domain.Error{Type: domain.InternalServerError})

	_, err := usecase.CreateGameCategory(context.Background(), domain.GameCategory{Name: "Adu Cepat"})

	assert.Equal(t, domain.InternalServerError, err.Type)
}

func TestGameCategoryUsecase_UpdateGameCategoryById(t *testing.T) {
	t.Run("can change the case of its own name", func(t *testing.T) {
		usecase, repo := newGameCategoryUsecase(t)
		updated := domain.GameCategory{Name: "ADU STRATEGI"}
		repo.EXPECT().GetGameCategoryById(gomock.Any(), int64(1)).Return(existingGameCategories[0], nil)
		repo.EXPECT().GetGameCategoryList(gomock.Any()).Return(existingGameCategories, nil)
		repo.EXPECT().UpdateGameCategoryById(gomock.Any(), updated, int64(1)).Return(updated, nil)

		gameCategory, err := usecase.UpdateGameCategoryById(context.Background(), updated, 1)

		assert.Nil(t, err)
		assert.Equal(t, updated, gameCategory)
	})

	t.Run("rejects the name of another category", func(t *testing.T) {
		usecase, repo := newGameCategoryUsecase(t)
		repo.EXPECT().GetGameCategoryById(gomock.Any(), int64(1)).Return(existingGameCategories[0], nil)
		repo.EXPECT().GetGameCategoryList(gomock.Any()).Return(existingGameCategories, nil)

		_, err := usecase.UpdateGameCategoryById(context.Background(), domain.GameCategory{Name: "Adu Bohong"}, 1)

		assert.Equal(t, domain.BadRequest, err.Type)
	})

	t.Run("not found", func(t *testing.T) {
		usecase, repo := newGameCategoryUsecase(t)
		repo.EXPECT().GetGameCategoryById(gomock.Any(), int64(99)).Return(domain.GameCategory{}, &domain.Error{Type: domain.NotFound})

		_, err := usecase.UpdateGameCategoryById(context.Background(), domain.GameCategory{Name: "Adu Cepat"}, 99)

		assert.Equal(t, domain.NotFound, err.Type)
	})
}

func TestGameCategoryUsecase_DeleteGameCategoryById(t *testing.T) {
	t.Run("is refused while the category has games", func(t *testing.T) {
		usecase, repo := newGameCategoryUsecase(t)
		repo.EXPECT().GetGameCategoryById(gomock.Any(), int64(1)).Return(domain.GameCategory{Id: 1, GameCount: 2}, nil)

		err := usecase.DeleteGameCategoryById(context.Background(), 1)

		assert.Equal(t, domain.BadRequest, err.Type)
		assert.Contains(t, err.Message, "still has 2 game(s)")
	})

	t.Run("success", func(t *testing.T) {
		usecase, repo := newGameCategoryUsecase(t)
		repo.EXPECT().GetGameCategoryById(gomock.Any(), int64(1)).Return(existingGameCategories[0], nil)
		repo.EXPECT().DeleteGameCategoryById(gomock.Any(), int64(1)).Return(nil)

		assert.Nil(t, usecase.DeleteGameCategoryById(context.Background(), 1))
	})

	t.Run("not found", func(t *testing.T) {
		usecase, repo := newGameCategoryUsecase(t)
		repo.EXPECT().GetGameCategoryById(gomock.Any(), int64(99)).Return(domain.GameCategory{}, &domain.Error{Type: domain.NotFound})

		assert.Equal(t, domain.NotFound, usecase.DeleteGameCategoryById(context.Background(), 99).Type)
	})
}
