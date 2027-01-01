package restapi

import (
	"apps/api/domain"
	"net/http"

	"github.com/gorilla/mux"
)

type CategoryRouter struct {
	handler        CategoryHandler
	authMiddleware AuthMiddleware
}

func NewCategoryRouter(handler CategoryHandler, authMiddleware AuthMiddleware) CategoryRouter {
	return CategoryRouter{handler: handler, authMiddleware: authMiddleware}
}

func (categoryRouter CategoryRouter) AddRouter(router *mux.Router) {
	router.HandleFunc("/categories", categoryRouter.authMiddleware.RequirePermission(categoryRouter.handler.GetCategoryList, domain.PermissionCategoryView, domain.PermissionProductCreate, domain.PermissionProductUpdate)).Methods(http.MethodGet)
	router.HandleFunc("/categories/{categoryId}", categoryRouter.authMiddleware.RequirePermission(categoryRouter.handler.GetCategoryById, domain.PermissionCategoryView, domain.PermissionProductCreate, domain.PermissionProductUpdate)).Methods(http.MethodGet)
	router.HandleFunc("/categories/{categoryId}", categoryRouter.authMiddleware.RequirePermission(categoryRouter.handler.DeleteCategoryById, domain.PermissionCategoryDelete)).Methods(http.MethodDelete)
	router.HandleFunc("/categories/{categoryId}", categoryRouter.authMiddleware.RequirePermission(categoryRouter.handler.UpdateCategoryById, domain.PermissionCategoryUpdate)).Methods(http.MethodPut, http.MethodOptions)
	router.HandleFunc("/categories", categoryRouter.authMiddleware.RequirePermission(categoryRouter.handler.CreateCategory, domain.PermissionCategoryCreate)).Methods(http.MethodPost, http.MethodOptions)
}
