package restapi

import (
	"apps/api/domain"
	"net/http"

	"github.com/gorilla/mux"
)

type GameCategoryRouter struct {
	handler        GameCategoryHandler
	authMiddleware AuthMiddleware
}

func NewGameCategoryRouter(handler GameCategoryHandler, authMiddleware AuthMiddleware) GameCategoryRouter {
	return GameCategoryRouter{handler: handler, authMiddleware: authMiddleware}
}

func (gameCategoryRouter GameCategoryRouter) AddRouter(router *mux.Router) {
	router.HandleFunc("/game-categories", gameCategoryRouter.authMiddleware.RequirePermission(gameCategoryRouter.handler.GetGameCategoryList, domain.PermissionGameCategoryView, domain.PermissionGameCreate, domain.PermissionGameUpdate)).Methods(http.MethodGet)
	router.HandleFunc("/game-categories/{gameCategoryId}", gameCategoryRouter.authMiddleware.RequirePermission(gameCategoryRouter.handler.GetGameCategoryById, domain.PermissionGameCategoryView, domain.PermissionGameCreate, domain.PermissionGameUpdate)).Methods(http.MethodGet)
	router.HandleFunc("/game-categories/{gameCategoryId}", gameCategoryRouter.authMiddleware.RequirePermission(gameCategoryRouter.handler.DeleteGameCategoryById, domain.PermissionGameCategoryDelete)).Methods(http.MethodDelete)
	router.HandleFunc("/game-categories/{gameCategoryId}", gameCategoryRouter.authMiddleware.RequirePermission(gameCategoryRouter.handler.UpdateGameCategoryById, domain.PermissionGameCategoryUpdate)).Methods(http.MethodPut, http.MethodOptions)
	router.HandleFunc("/game-categories", gameCategoryRouter.authMiddleware.RequirePermission(gameCategoryRouter.handler.CreateGameCategory, domain.PermissionGameCategoryCreate)).Methods(http.MethodPost, http.MethodOptions)
}
