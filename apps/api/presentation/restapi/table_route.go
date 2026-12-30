package restapi

import (
	"apps/api/domain"
	"net/http"

	"github.com/gorilla/mux"
)

type TableRouter struct {
	handler        TableHandler
	authMiddleware AuthMiddleware
}

func NewTableRouter(handler TableHandler, authMiddleware AuthMiddleware) TableRouter {
	return TableRouter{handler: handler, authMiddleware: authMiddleware}
}

func (tableRouter TableRouter) AddRouter(router *mux.Router) {
	router.HandleFunc("/tables", tableRouter.authMiddleware.RequirePermission(tableRouter.handler.GetTableList, domain.PermissionTableView)).Methods(http.MethodGet)
	router.HandleFunc("/tables/{tableId}", tableRouter.authMiddleware.RequirePermission(tableRouter.handler.GetTableById, domain.PermissionTableView)).Methods(http.MethodGet)
	router.HandleFunc("/tables/{tableId}", tableRouter.authMiddleware.RequirePermission(tableRouter.handler.DeleteTableById, domain.PermissionTableDelete)).Methods(http.MethodDelete)
	router.HandleFunc("/tables/{tableId}", tableRouter.authMiddleware.RequirePermission(tableRouter.handler.UpdateTableById, domain.PermissionTableUpdate)).Methods(http.MethodPut, http.MethodOptions)
	router.HandleFunc("/tables", tableRouter.authMiddleware.RequirePermission(tableRouter.handler.CreateTable, domain.PermissionTableCreate)).Methods(http.MethodPost, http.MethodOptions)
	router.HandleFunc("/tables/{tableId}/regenerate-code", tableRouter.authMiddleware.RequirePermission(tableRouter.handler.RegenerateTableCode, domain.PermissionTableRegenerateCode)).Methods(http.MethodPut, http.MethodOptions)
}
