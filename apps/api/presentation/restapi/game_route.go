package restapi

import (
	"apps/api/domain"
	"net/http"

	"github.com/gorilla/mux"
)

type GameRouter struct {
	handler        GameHandler
	authMiddleware AuthMiddleware
}

func NewGameRouter(handler GameHandler, authMiddleware AuthMiddleware) GameRouter {
	return GameRouter{handler: handler, authMiddleware: authMiddleware}
}

func (gameRouter GameRouter) AddRouter(router *mux.Router) {
	router.HandleFunc("/games", gameRouter.authMiddleware.RequirePermission(gameRouter.handler.GetGameList, domain.PermissionGameView)).Methods(http.MethodGet)
	router.HandleFunc("/games/{gameId}", gameRouter.authMiddleware.RequirePermission(gameRouter.handler.GetGameById, domain.PermissionGameView)).Methods(http.MethodGet)
	router.HandleFunc("/games/{gameId}", gameRouter.authMiddleware.RequirePermission(gameRouter.handler.DeleteGameById, domain.PermissionGameDelete)).Methods(http.MethodDelete)
	router.HandleFunc("/games/{gameId}", gameRouter.authMiddleware.RequirePermission(gameRouter.handler.UpdateGameById, domain.PermissionGameUpdate)).Methods(http.MethodPut, http.MethodOptions)
	router.HandleFunc("/games", gameRouter.authMiddleware.RequirePermission(gameRouter.handler.CreateGame, domain.PermissionGameCreate)).Methods(http.MethodPost, http.MethodOptions)
}
