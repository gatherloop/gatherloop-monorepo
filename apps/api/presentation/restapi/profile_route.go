package restapi

import (
	"net/http"

	"github.com/gorilla/mux"
)

type ProfileRouter struct {
	handler ProfileHandler
}

func NewProfileRouter(handler ProfileHandler) ProfileRouter {
	return ProfileRouter{handler: handler}
}

func (profileRouter ProfileRouter) AddRouter(router *mux.Router) {
	router.HandleFunc("/profile", CheckAuth(profileRouter.handler.GetProfile)).Methods(http.MethodGet)
	router.HandleFunc("/profile", CheckAuth(profileRouter.handler.UpdateProfile)).Methods(http.MethodPut, http.MethodOptions)
}
