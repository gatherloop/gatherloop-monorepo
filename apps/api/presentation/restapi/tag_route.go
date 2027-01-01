package restapi

import (
	"apps/api/domain"
	"net/http"

	"github.com/gorilla/mux"
)

type TagRouter struct {
	handler        TagHandler
	authMiddleware AuthMiddleware
}

func NewTagRouter(handler TagHandler, authMiddleware AuthMiddleware) TagRouter {
	return TagRouter{handler: handler, authMiddleware: authMiddleware}
}

func (tagRouter TagRouter) AddRouter(router *mux.Router) {
	router.HandleFunc("/tags", tagRouter.authMiddleware.RequirePermission(tagRouter.handler.GetTagList, domain.PermissionTagView, domain.PermissionProductCreate, domain.PermissionProductUpdate)).Methods(http.MethodGet)
	router.HandleFunc("/tags/{tagId}", tagRouter.authMiddleware.RequirePermission(tagRouter.handler.GetTagById, domain.PermissionTagView, domain.PermissionProductCreate, domain.PermissionProductUpdate)).Methods(http.MethodGet)
	router.HandleFunc("/tags/{tagId}", tagRouter.authMiddleware.RequirePermission(tagRouter.handler.DeleteTagById, domain.PermissionTagDelete)).Methods(http.MethodDelete)
	router.HandleFunc("/tags/{tagId}", tagRouter.authMiddleware.RequirePermission(tagRouter.handler.UpdateTagById, domain.PermissionTagUpdate)).Methods(http.MethodPut, http.MethodOptions)
	router.HandleFunc("/tags/{tagId}/variants", tagRouter.authMiddleware.RequirePermission(tagRouter.handler.SetTagVariants, domain.PermissionTagAssign)).Methods(http.MethodPut, http.MethodOptions)
	router.HandleFunc("/tags", tagRouter.authMiddleware.RequirePermission(tagRouter.handler.CreateTag, domain.PermissionTagCreate)).Methods(http.MethodPost, http.MethodOptions)
}
