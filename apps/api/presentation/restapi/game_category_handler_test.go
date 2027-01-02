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

func TestGameCategoryHandler(t *testing.T) {
	stored := domain.GameCategory{Id: 1, Name: "Adu Strategi"}
	notFound := &domain.Error{Type: domain.NotFound, Message: "not found"}
	getList := restapi.GameCategoryHandler.GetGameCategoryList
	getById := restapi.GameCategoryHandler.GetGameCategoryById
	create := restapi.GameCategoryHandler.CreateGameCategory
	update := restapi.GameCategoryHandler.UpdateGameCategoryById
	remove := restapi.GameCategoryHandler.DeleteGameCategoryById

	tests := []struct {
		name           string
		handle         func(restapi.GameCategoryHandler, http.ResponseWriter, *http.Request)
		id             string
		body           string
		setupMock      func(r *mock.MockGameCategoryRepoPort)
		expectedStatus int
		expectedBody   string
	}{
		{
			name:   "list",
			handle: getList,
			setupMock: func(r *mock.MockGameCategoryRepoPort) {
				r.EXPECT().GetGameCategoryList(gomock.Any()).Return([]domain.GameCategory{stored}, nil)
			},
			expectedStatus: http.StatusOK,
			expectedBody:   `"name":"Adu Strategi"`,
		},
		{
			name:   "empty list is an array",
			handle: getList,
			setupMock: func(r *mock.MockGameCategoryRepoPort) {
				r.EXPECT().GetGameCategoryList(gomock.Any()).Return(nil, nil)
			},
			expectedStatus: http.StatusOK,
			expectedBody:   `"data":[]`,
		},
		{
			name:   "list error",
			handle: getList,
			setupMock: func(r *mock.MockGameCategoryRepoPort) {
				r.EXPECT().GetGameCategoryList(gomock.Any()).Return(nil, &domain.Error{Type: domain.InternalServerError})
			},
			expectedStatus: http.StatusInternalServerError,
		},
		{
			name:   "find by id",
			handle: getById,
			id:     "1",
			setupMock: func(r *mock.MockGameCategoryRepoPort) {
				r.EXPECT().GetGameCategoryById(gomock.Any(), int64(1)).Return(stored, nil)
			},
			expectedStatus: http.StatusOK,
			expectedBody:   `"name":"Adu Strategi"`,
		},
		{
			name:   "find by id not found",
			handle: getById,
			id:     "99",
			setupMock: func(r *mock.MockGameCategoryRepoPort) {
				r.EXPECT().GetGameCategoryById(gomock.Any(), int64(99)).Return(domain.GameCategory{}, notFound)
			},
			expectedStatus: http.StatusNotFound,
		},
		{name: "find by invalid id", handle: getById, id: "abc", expectedStatus: http.StatusBadRequest},
		{
			name:   "create",
			handle: create,
			body:   `{"name":"Adu Bohong"}`,
			setupMock: func(r *mock.MockGameCategoryRepoPort) {
				r.EXPECT().GetGameCategoryList(gomock.Any()).Return([]domain.GameCategory{stored}, nil)
				r.EXPECT().CreateGameCategory(gomock.Any(), domain.GameCategory{Name: "Adu Bohong"}).Return(domain.GameCategory{Id: 2, Name: "Adu Bohong"}, nil)
			},
			expectedStatus: http.StatusOK,
			expectedBody:   `"id":2`,
		},
		{
			name:   "create duplicate",
			handle: create,
			body:   `{"name":"Adu Strategi"}`,
			setupMock: func(r *mock.MockGameCategoryRepoPort) {
				r.EXPECT().GetGameCategoryList(gomock.Any()).Return([]domain.GameCategory{stored}, nil)
			},
			expectedStatus: http.StatusBadRequest,
		},
		{name: "create with invalid body", handle: create, body: `{`, expectedStatus: http.StatusBadRequest},
		{
			name:   "update",
			handle: update,
			id:     "1",
			body:   `{"name":"Adu Otak"}`,
			setupMock: func(r *mock.MockGameCategoryRepoPort) {
				r.EXPECT().GetGameCategoryById(gomock.Any(), int64(1)).Return(stored, nil)
				r.EXPECT().GetGameCategoryList(gomock.Any()).Return([]domain.GameCategory{stored}, nil)
				r.EXPECT().UpdateGameCategoryById(gomock.Any(), domain.GameCategory{Name: "Adu Otak"}, int64(1)).Return(domain.GameCategory{Id: 1, Name: "Adu Otak"}, nil)
			},
			expectedStatus: http.StatusOK,
			expectedBody:   `"name":"Adu Otak"`,
		},
		{name: "update invalid id", handle: update, id: "abc", body: `{"name":"x"}`, expectedStatus: http.StatusBadRequest},
		{
			name:   "delete",
			handle: remove,
			id:     "1",
			setupMock: func(r *mock.MockGameCategoryRepoPort) {
				r.EXPECT().GetGameCategoryById(gomock.Any(), int64(1)).Return(stored, nil)
				r.EXPECT().DeleteGameCategoryById(gomock.Any(), int64(1)).Return(nil)
			},
			expectedStatus: http.StatusOK,
		},
		{
			name:   "delete not found",
			handle: remove,
			id:     "99",
			setupMock: func(r *mock.MockGameCategoryRepoPort) {
				r.EXPECT().GetGameCategoryById(gomock.Any(), int64(99)).Return(domain.GameCategory{}, notFound)
			},
			expectedStatus: http.StatusNotFound,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			repo := mock.NewMockGameCategoryRepoPort(gomock.NewController(t))
			if tt.setupMock != nil {
				tt.setupMock(repo)
			}
			handler := restapi.NewGameCategoryHandler(domain.NewGameCategoryUsecase(repo, domain.NewGameCategoryService(repo)))
			req := httptest.NewRequest(http.MethodPost, "/", strings.NewReader(tt.body))
			req = mux.SetURLVars(req, map[string]string{"gameCategoryId": tt.id})
			w := httptest.NewRecorder()

			tt.handle(handler, w, req)

			assert.Equal(t, tt.expectedStatus, w.Code)
			assert.Contains(t, w.Body.String(), tt.expectedBody)
		})
	}
}
