package restapi

import (
	"apps/api/domain"
	"net/http"

	"github.com/gorilla/mux"
)

type StockCheckRouter struct {
	handler        StockCheckHandler
	authMiddleware AuthMiddleware
}

func NewStockCheckRouter(handler StockCheckHandler, authMiddleware AuthMiddleware) StockCheckRouter {
	return StockCheckRouter{handler: handler, authMiddleware: authMiddleware}
}

func (r StockCheckRouter) AddRouter(router *mux.Router) {
	router.HandleFunc("/stock-checks", r.authMiddleware.RequirePermission(r.handler.GetStockCheckList, domain.PermissionStockCheckView)).Methods(http.MethodGet)
	router.HandleFunc("/stock-checks", r.authMiddleware.RequirePermission(r.handler.CreateStockCheck, domain.PermissionStockCheckCreate)).Methods(http.MethodPost, http.MethodOptions)
	router.HandleFunc("/stock-checks/{stockCheckId}", r.authMiddleware.RequirePermission(r.handler.GetStockCheckById, domain.PermissionStockCheckView)).Methods(http.MethodGet)
	router.HandleFunc("/stock-checks/{stockCheckId}", r.authMiddleware.RequirePermission(r.handler.UpdateStockCheckById, domain.PermissionStockCheckUpdate)).Methods(http.MethodPut, http.MethodOptions)
	router.HandleFunc("/stock-checks/{stockCheckId}", r.authMiddleware.RequirePermission(r.handler.DeleteStockCheckById, domain.PermissionStockCheckDelete)).Methods(http.MethodDelete)
	router.HandleFunc("/stock-checks/{stockCheckId}/purchase-list", r.authMiddleware.RequirePermission(r.handler.GetPurchaseList, domain.PermissionStockCheckView)).Methods(http.MethodGet)
}
