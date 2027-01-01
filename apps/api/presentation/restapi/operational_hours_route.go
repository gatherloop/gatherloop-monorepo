package restapi

import (
	"apps/api/domain"
	"net/http"

	"github.com/gorilla/mux"
)

type OperationalHoursRouter struct {
	handler        OperationalHoursHandler
	authMiddleware AuthMiddleware
}

func NewOperationalHoursRouter(handler OperationalHoursHandler, authMiddleware AuthMiddleware) OperationalHoursRouter {
	return OperationalHoursRouter{handler: handler, authMiddleware: authMiddleware}
}

func (operationalHoursRouter OperationalHoursRouter) AddRouter(router *mux.Router) {
	router.HandleFunc("/operational-hours", operationalHoursRouter.authMiddleware.RequirePermission(operationalHoursRouter.handler.GetOperationalHours, domain.PermissionOperationalHoursView)).Methods(http.MethodGet)
	router.HandleFunc("/operational-hours", operationalHoursRouter.authMiddleware.RequirePermission(operationalHoursRouter.handler.UpdateOperationalHours, domain.PermissionOperationalHoursUpdate)).Methods(http.MethodPut, http.MethodOptions)
}
