package restapi_test

import (
	"apps/api/data/mock"
	"apps/api/domain"
	"apps/api/presentation/restapi"
	"bytes"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/stretchr/testify/assert"
	"go.uber.org/mock/gomock"
)

func TestProfileHandler_GetProfile(t *testing.T) {
	tests := []struct {
		name           string
		withUserId     bool
		setupMock      func(r *mock.MockAuthRepoPort)
		expectedStatus int
	}{
		{
			name:       "success",
			withUserId: true,
			setupMock: func(r *mock.MockAuthRepoPort) {
				r.EXPECT().GetUserById(gomock.Any(), int64(1)).Return(domain.User{Id: 1, Username: "admin", Name: "Admin"}, nil)
			},
			expectedStatus: http.StatusOK,
		},
		{
			name:           "missing user id",
			withUserId:     false,
			setupMock:      func(r *mock.MockAuthRepoPort) {},
			expectedStatus: http.StatusUnauthorized,
		},
		{
			name:       "not found",
			withUserId: true,
			setupMock: func(r *mock.MockAuthRepoPort) {
				r.EXPECT().GetUserById(gomock.Any(), int64(1)).Return(domain.User{}, &domain.Error{Type: domain.NotFound, Message: "not found"})
			},
			expectedStatus: http.StatusNotFound,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			ctrl := gomock.NewController(t)
			defer ctrl.Finish()
			mockRepo := mock.NewMockAuthRepoPort(ctrl)
			tt.setupMock(mockRepo)
			handler := restapi.NewProfileHandler(domain.NewAuthUsecase(mockRepo))
			req := httptest.NewRequest(http.MethodGet, "/profile", nil)
			if tt.withUserId {
				req = req.WithContext(restapi.WithUserId(req.Context(), 1))
			}
			w := httptest.NewRecorder()
			handler.GetProfile(w, req)
			assert.Equal(t, tt.expectedStatus, w.Code)
		})
	}
}

func TestProfileHandler_UpdateProfile(t *testing.T) {
	tests := []struct {
		name           string
		body           string
		setupMock      func(r *mock.MockAuthRepoPort)
		expectedStatus int
	}{
		{
			name: "success",
			body: `{"username": "newadmin", "name": "New Admin"}`,
			setupMock: func(r *mock.MockAuthRepoPort) {
				r.EXPECT().GetUserByUsername(gomock.Any(), "newadmin").Return(domain.User{}, &domain.Error{Type: domain.NotFound})
				r.EXPECT().UpdateUserById(gomock.Any(), gomock.Any(), int64(1)).Return(nil)
				r.EXPECT().GetUserById(gomock.Any(), int64(1)).Return(domain.User{Id: 1, Username: "newadmin", Name: "New Admin"}, nil)
			},
			expectedStatus: http.StatusOK,
		},
		{
			name:           "invalid JSON body",
			body:           `{invalid`,
			setupMock:      func(r *mock.MockAuthRepoPort) {},
			expectedStatus: http.StatusBadRequest,
		},
		{
			name: "username taken",
			body: `{"username": "other", "name": "Admin"}`,
			setupMock: func(r *mock.MockAuthRepoPort) {
				r.EXPECT().GetUserByUsername(gomock.Any(), "other").Return(domain.User{Id: 2, Username: "other"}, nil)
			},
			expectedStatus: http.StatusBadRequest,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			ctrl := gomock.NewController(t)
			defer ctrl.Finish()
			mockRepo := mock.NewMockAuthRepoPort(ctrl)
			tt.setupMock(mockRepo)
			handler := restapi.NewProfileHandler(domain.NewAuthUsecase(mockRepo))
			req := httptest.NewRequest(http.MethodPut, "/profile", bytes.NewBufferString(tt.body))
			req.Header.Set("Content-Type", "application/json")
			req = req.WithContext(restapi.WithUserId(req.Context(), 1))
			w := httptest.NewRecorder()
			handler.UpdateProfile(w, req)
			assert.Equal(t, tt.expectedStatus, w.Code)
		})
	}
}
