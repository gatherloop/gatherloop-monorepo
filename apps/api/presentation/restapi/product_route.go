package restapi

import (
	"apps/api/domain"
	"net/http"

	"github.com/gorilla/mux"
)

type ProductRouter struct {
	handler        ProductHandler
	authMiddleware AuthMiddleware
}

func NewProductRouter(handler ProductHandler, authMiddleware AuthMiddleware) ProductRouter {
	return ProductRouter{handler: handler, authMiddleware: authMiddleware}
}

func (productRouter ProductRouter) AddRouter(router *mux.Router) {
	router.HandleFunc("/products", productRouter.authMiddleware.RequirePermission(productRouter.handler.GetProductList, domain.PermissionProductView, domain.PermissionTransactionCreate, domain.PermissionTransactionUpdate, domain.PermissionRentalCheckin)).Methods(http.MethodGet)
	router.HandleFunc("/products/{productId}", productRouter.authMiddleware.RequirePermission(productRouter.handler.GetProductById, domain.PermissionProductView, domain.PermissionTransactionCreate, domain.PermissionTransactionUpdate, domain.PermissionRentalCheckin)).Methods(http.MethodGet)
	router.HandleFunc("/products/{productId}", productRouter.authMiddleware.RequirePermission(productRouter.handler.DeleteProductById, domain.PermissionProductDelete)).Methods(http.MethodDelete)
	router.HandleFunc("/products/{productId}", productRouter.authMiddleware.RequirePermission(productRouter.handler.UpdateProductById, domain.PermissionProductUpdate)).Methods(http.MethodPut, http.MethodOptions)
	router.HandleFunc("/products", productRouter.authMiddleware.RequirePermission(productRouter.handler.CreateProduct, domain.PermissionProductCreate)).Methods(http.MethodPost, http.MethodOptions)
}
