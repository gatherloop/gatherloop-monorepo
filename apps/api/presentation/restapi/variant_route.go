package restapi

import (
	"apps/api/domain"
	"net/http"

	"github.com/gorilla/mux"
)

type VariantRouter struct {
	handler        VariantHandler
	authMiddleware AuthMiddleware
}

func NewVariantRouter(handler VariantHandler, authMiddleware AuthMiddleware) VariantRouter {
	return VariantRouter{handler: handler, authMiddleware: authMiddleware}
}

func (variantRouter VariantRouter) AddRouter(router *mux.Router) {
	router.HandleFunc("/variants", variantRouter.authMiddleware.RequirePermission(variantRouter.handler.GetVariantList, domain.PermissionProductView, domain.PermissionTransactionCreate, domain.PermissionTransactionUpdate, domain.PermissionRentalCheckin, domain.PermissionRecipeView, domain.PermissionTagAssign)).Methods(http.MethodGet)
	router.HandleFunc("/variants/{variantId}", variantRouter.authMiddleware.RequirePermission(variantRouter.handler.GetVariantById, domain.PermissionProductView, domain.PermissionTransactionCreate, domain.PermissionTransactionUpdate, domain.PermissionRentalCheckin, domain.PermissionRecipeView, domain.PermissionTagAssign)).Methods(http.MethodGet)
	router.HandleFunc("/variants/{variantId}", variantRouter.authMiddleware.RequirePermission(variantRouter.handler.DeleteVariantById, domain.PermissionProductUpdate)).Methods(http.MethodDelete)
	router.HandleFunc("/variants/{variantId}", variantRouter.authMiddleware.RequirePermission(variantRouter.handler.UpdateVariantById, domain.PermissionProductUpdate)).Methods(http.MethodPut, http.MethodOptions)
	router.HandleFunc("/variants", variantRouter.authMiddleware.RequirePermission(variantRouter.handler.CreateVariant, domain.PermissionProductUpdate)).Methods(http.MethodPost, http.MethodOptions)
}
