package restapi

import (
	"net/http"

	"github.com/gorilla/mux"
)

type RoleRouter struct {
	handler        RoleHandler
	authMiddleware AuthMiddleware
}

func NewRoleRouter(handler RoleHandler, authMiddleware AuthMiddleware) RoleRouter {
	return RoleRouter{handler: handler, authMiddleware: authMiddleware}
}

func (roleRouter RoleRouter) AddRouter(router *mux.Router) {
	router.HandleFunc("/roles", roleRouter.authMiddleware.RequireSuperAdmin(roleRouter.handler.GetRoleList)).Methods(http.MethodGet)
	router.HandleFunc("/roles/{roleId}", roleRouter.authMiddleware.RequireSuperAdmin(roleRouter.handler.GetRoleById)).Methods(http.MethodGet)
	router.HandleFunc("/roles/{roleId}", roleRouter.authMiddleware.RequireSuperAdmin(roleRouter.handler.DeleteRoleById)).Methods(http.MethodDelete)
	router.HandleFunc("/roles/{roleId}", roleRouter.authMiddleware.RequireSuperAdmin(roleRouter.handler.UpdateRoleById)).Methods(http.MethodPut, http.MethodOptions)
	router.HandleFunc("/roles", roleRouter.authMiddleware.RequireSuperAdmin(roleRouter.handler.CreateRole)).Methods(http.MethodPost, http.MethodOptions)
}
