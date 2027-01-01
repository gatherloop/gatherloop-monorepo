package restapi

import (
	"apps/api/domain"
	"net/http"

	"github.com/gorilla/mux"
)

type SupplierRouter struct {
	handler        SupplierHandler
	authMiddleware AuthMiddleware
}

func NewSupplierRouter(handler SupplierHandler, authMiddleware AuthMiddleware) SupplierRouter {
	return SupplierRouter{handler: handler, authMiddleware: authMiddleware}
}

func (supplierRouter SupplierRouter) AddRouter(router *mux.Router) {
	router.HandleFunc("/suppliers", supplierRouter.authMiddleware.RequirePermission(supplierRouter.handler.GetSupplierList, domain.PermissionSupplierView, domain.PermissionMaterialCreate, domain.PermissionMaterialUpdate)).Methods(http.MethodGet)
	router.HandleFunc("/suppliers/{supplierId}", supplierRouter.authMiddleware.RequirePermission(supplierRouter.handler.GetSupplierById, domain.PermissionSupplierView, domain.PermissionMaterialCreate, domain.PermissionMaterialUpdate)).Methods(http.MethodGet)
	router.HandleFunc("/suppliers/{supplierId}", supplierRouter.authMiddleware.RequirePermission(supplierRouter.handler.DeleteSupplierById, domain.PermissionSupplierDelete)).Methods(http.MethodDelete)
	router.HandleFunc("/suppliers/{supplierId}", supplierRouter.authMiddleware.RequirePermission(supplierRouter.handler.UpdateSupplierById, domain.PermissionSupplierUpdate)).Methods(http.MethodPut, http.MethodOptions)
	router.HandleFunc("/suppliers", supplierRouter.authMiddleware.RequirePermission(supplierRouter.handler.CreateSupplier, domain.PermissionSupplierCreate)).Methods(http.MethodPost, http.MethodOptions)
}
