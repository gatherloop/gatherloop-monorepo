package restapi

import (
	"net/http"

	"github.com/gorilla/mux"
)

type UserRouter struct {
	handler        UserHandler
	authMiddleware AuthMiddleware
}

func NewUserRouter(handler UserHandler, authMiddleware AuthMiddleware) UserRouter {
	return UserRouter{handler: handler, authMiddleware: authMiddleware}
}

func (userRouter UserRouter) AddRouter(router *mux.Router) {
	router.HandleFunc("/users", userRouter.authMiddleware.RequireSuperAdmin(userRouter.handler.GetUserList)).Methods(http.MethodGet)
	router.HandleFunc("/users/{userId}", userRouter.authMiddleware.RequireSuperAdmin(userRouter.handler.GetUserById)).Methods(http.MethodGet)
	router.HandleFunc("/users/{userId}", userRouter.authMiddleware.RequireSuperAdmin(userRouter.handler.DeactivateUserById)).Methods(http.MethodDelete)
	router.HandleFunc("/users/{userId}", userRouter.authMiddleware.RequireSuperAdmin(userRouter.handler.UpdateUserById)).Methods(http.MethodPut, http.MethodOptions)
	router.HandleFunc("/users", userRouter.authMiddleware.RequireSuperAdmin(userRouter.handler.CreateUser)).Methods(http.MethodPost, http.MethodOptions)
	router.HandleFunc("/users/{userId}/password", userRouter.authMiddleware.RequireSuperAdmin(userRouter.handler.ResetUserPasswordById)).Methods(http.MethodPut, http.MethodOptions)
}
