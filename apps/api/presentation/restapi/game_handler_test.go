package restapi_test

import (
	"apps/api/data/mock"
	"apps/api/domain"
	"apps/api/presentation/restapi"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gorilla/mux"
	"github.com/stretchr/testify/assert"
	"go.uber.org/mock/gomock"
)

func TestGameHandler(t *testing.T) {
	const body = `{"categoryId":2,"title":"Coup","description":"","minPlayers":2,"maxPlayers":6,"minPlayingMinutes":10,"maxPlayingMinutes":15,"minAge":0,"complexity":1.4}`
	request := domain.Game{
		CategoryId: 2, Title: "Coup", MinPlayers: 2, MaxPlayers: 6,
		MinPlayingMinutes: 10, MaxPlayingMinutes: 15, Complexity: 1.4,
	}
	stored := request
	stored.Id = 7
	stored.Category = domain.GameCategory{Id: 2, Name: "Adu Bohong"}
	notFound := &domain.Error{Type: domain.NotFound, Message: "not found"}
	getList := restapi.GameHandler.GetGameList
	getById := restapi.GameHandler.GetGameById
	create := restapi.GameHandler.CreateGame
	update := restapi.GameHandler.UpdateGameById
	remove := restapi.GameHandler.DeleteGameById

	tests := []struct {
		name           string
		handle         func(restapi.GameHandler, http.ResponseWriter, *http.Request)
		target         string
		id             string
		body           string
		setupMock      func(games *mock.MockGameRepoPort, categories *mock.MockGameCategoryRepoPort)
		expectedStatus int
		expectedBody   string
	}{
		{
			name:   "list passes the search and page",
			handle: getList,
			target: "/games?query=co&skip=10&limit=5&sortBy=created_at&order=asc",
			setupMock: func(games *mock.MockGameRepoPort, _ *mock.MockGameCategoryRepoPort) {
				games.EXPECT().GetGameList(gomock.Any(), "co", domain.CreatedAt, domain.Ascending, 10, 5).Return([]domain.Game{stored}, nil)
				games.EXPECT().GetGameListTotal(gomock.Any(), "co").Return(int64(11), nil)
			},
			expectedStatus: http.StatusOK,
			expectedBody:   `"meta":{"total":11}`,
		},
		{
			name:   "empty list is an array",
			handle: getList,
			setupMock: func(games *mock.MockGameRepoPort, _ *mock.MockGameCategoryRepoPort) {
				games.EXPECT().GetGameList(gomock.Any(), "", gomock.Any(), gomock.Any(), 0, 0).Return(nil, nil)
				games.EXPECT().GetGameListTotal(gomock.Any(), "").Return(int64(0), nil)
			},
			expectedStatus: http.StatusOK,
			expectedBody:   `"data":[]`,
		},
		{name: "list with invalid skip", handle: getList, target: "/games?skip=abc", expectedStatus: http.StatusBadRequest},
		{
			name:   "find by id includes the category",
			handle: getById,
			id:     "7",
			setupMock: func(games *mock.MockGameRepoPort, _ *mock.MockGameCategoryRepoPort) {
				games.EXPECT().GetGameById(gomock.Any(), int64(7)).Return(stored, nil)
			},
			expectedStatus: http.StatusOK,
			expectedBody:   `"category":{"id":2,"name":"Adu Bohong"}`,
		},
		{
			name:   "find by id not found",
			handle: getById,
			id:     "99",
			setupMock: func(games *mock.MockGameRepoPort, _ *mock.MockGameCategoryRepoPort) {
				games.EXPECT().GetGameById(gomock.Any(), int64(99)).Return(domain.Game{}, notFound)
			},
			expectedStatus: http.StatusNotFound,
		},
		{name: "find by invalid id", handle: getById, id: "abc", expectedStatus: http.StatusBadRequest},
		{
			name:   "create",
			handle: create,
			body:   body,
			setupMock: func(games *mock.MockGameRepoPort, categories *mock.MockGameCategoryRepoPort) {
				categories.EXPECT().GetGameCategoryById(gomock.Any(), int64(2)).Return(stored.Category, nil)
				games.EXPECT().CreateGame(gomock.Any(), request).Return(stored, nil)
			},
			expectedStatus: http.StatusOK,
			expectedBody:   `"complexity":1.4`,
		},
		{
			name:           "create with maximum players below minimum",
			handle:         create,
			body:           strings.Replace(body, `"maxPlayers":6`, `"maxPlayers":1`, 1),
			expectedStatus: http.StatusBadRequest,
			expectedBody:   "maximum players must not be below minimum players",
		},
		{name: "create without a category", handle: create, body: strings.Replace(body, `"categoryId":2,`, "", 1), expectedStatus: http.StatusBadRequest},
		{name: "create with fractional players", handle: create, body: strings.Replace(body, `"minPlayers":2`, `"minPlayers":2.5`, 1), expectedStatus: http.StatusBadRequest},
		{
			name:   "update",
			handle: update,
			id:     "7",
			body:   body,
			setupMock: func(games *mock.MockGameRepoPort, categories *mock.MockGameCategoryRepoPort) {
				games.EXPECT().GetGameById(gomock.Any(), int64(7)).Return(stored, nil)
				categories.EXPECT().GetGameCategoryById(gomock.Any(), int64(2)).Return(stored.Category, nil)
				games.EXPECT().UpdateGameById(gomock.Any(), request, int64(7)).Return(stored, nil)
			},
			expectedStatus: http.StatusOK,
			expectedBody:   `"id":7`,
		},
		{name: "update invalid id", handle: update, id: "abc", body: body, expectedStatus: http.StatusBadRequest},
		{
			name:   "delete",
			handle: remove,
			id:     "7",
			setupMock: func(games *mock.MockGameRepoPort, _ *mock.MockGameCategoryRepoPort) {
				games.EXPECT().GetGameById(gomock.Any(), int64(7)).Return(stored, nil)
				games.EXPECT().DeleteGameById(gomock.Any(), int64(7)).Return(nil)
			},
			expectedStatus: http.StatusOK,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			ctrl := gomock.NewController(t)
			games, categories := mock.NewMockGameRepoPort(ctrl), mock.NewMockGameCategoryRepoPort(ctrl)
			if tt.setupMock != nil {
				tt.setupMock(games, categories)
			}
			handler := restapi.NewGameHandler(domain.NewGameUsecase(games, domain.NewGameService(categories)))
			target := tt.target
			if target == "" {
				target = "/games"
			}
			req := httptest.NewRequest(http.MethodPost, target, strings.NewReader(tt.body))
			req = mux.SetURLVars(req, map[string]string{"gameId": tt.id})
			w := httptest.NewRecorder()

			tt.handle(handler, w, req)

			assert.Equal(t, tt.expectedStatus, w.Code)
			assert.Contains(t, w.Body.String(), tt.expectedBody)
		})
	}
}
