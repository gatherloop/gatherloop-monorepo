package restapi

import (
	"apps/api/domain"
	"net/http"

	"github.com/gorilla/mux"
)

type AvailabilityRouter struct {
	handler        AvailabilityHandler
	authMiddleware AuthMiddleware
}

func NewAvailabilityRouter(handler AvailabilityHandler, authMiddleware AuthMiddleware) AvailabilityRouter {
	return AvailabilityRouter{handler: handler, authMiddleware: authMiddleware}
}

func (availabilityRouter AvailabilityRouter) AddRouter(router *mux.Router) {
	router.HandleFunc("/availability", availabilityRouter.authMiddleware.RequirePermission(availabilityRouter.handler.GetAvailabilityList, domain.PermissionAvailabilityView)).Methods(http.MethodGet)
	router.HandleFunc("/availability", availabilityRouter.authMiddleware.RequirePermission(availabilityRouter.handler.UpdateAvailability, domain.PermissionAvailabilityUpdate)).Methods(http.MethodPut, http.MethodOptions)
	router.HandleFunc("/availability/{level}/{id}/movements", availabilityRouter.authMiddleware.RequirePermission(availabilityRouter.handler.GetAvailabilityMovementList, domain.PermissionAvailabilityView)).Methods(http.MethodGet)
}
