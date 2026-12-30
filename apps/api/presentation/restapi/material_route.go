package restapi

import (
	"apps/api/domain"
	"net/http"

	"github.com/gorilla/mux"
)

type MaterialRouter struct {
	handler        MaterialHandler
	authMiddleware AuthMiddleware
}

func NewMaterialRouter(handler MaterialHandler, authMiddleware AuthMiddleware) MaterialRouter {
	return MaterialRouter{handler: handler, authMiddleware: authMiddleware}
}

func (materialRouter MaterialRouter) AddRouter(router *mux.Router) {
	router.HandleFunc("/materials", materialRouter.authMiddleware.RequirePermission(materialRouter.handler.GetMaterialList, domain.PermissionMaterialView, domain.PermissionProductCreate, domain.PermissionProductUpdate, domain.PermissionStockCheckCreate, domain.PermissionStockCheckUpdate)).Methods(http.MethodGet)
	router.HandleFunc("/materials/{materialId}", materialRouter.authMiddleware.RequirePermission(materialRouter.handler.GetMaterialById, domain.PermissionMaterialView, domain.PermissionProductCreate, domain.PermissionProductUpdate, domain.PermissionStockCheckCreate, domain.PermissionStockCheckUpdate)).Methods(http.MethodGet)
	router.HandleFunc("/materials/{materialId}", materialRouter.authMiddleware.RequirePermission(materialRouter.handler.DeleteMaterialById, domain.PermissionMaterialDelete)).Methods(http.MethodDelete)
	router.HandleFunc("/materials/{materialId}", materialRouter.authMiddleware.RequirePermission(materialRouter.handler.UpdateMaterialById, domain.PermissionMaterialUpdate)).Methods(http.MethodPut, http.MethodOptions)
	router.HandleFunc("/materials", materialRouter.authMiddleware.RequirePermission(materialRouter.handler.CreateMaterial, domain.PermissionMaterialCreate)).Methods(http.MethodPost, http.MethodOptions)
}
