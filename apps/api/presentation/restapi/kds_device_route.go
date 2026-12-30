package restapi

import (
	"apps/api/domain"
	"net/http"

	"github.com/gorilla/mux"
)

type KdsDeviceRouter struct {
	handler        KdsDeviceHandler
	authMiddleware AuthMiddleware
}

func NewKdsDeviceRouter(handler KdsDeviceHandler, authMiddleware AuthMiddleware) KdsDeviceRouter {
	return KdsDeviceRouter{handler: handler, authMiddleware: authMiddleware}
}

func (kdsDeviceRouter KdsDeviceRouter) AddRouter(router *mux.Router) {
	router.HandleFunc("/kds/devices", kdsDeviceRouter.authMiddleware.RequirePermission(kdsDeviceRouter.handler.GetKdsDeviceList, domain.PermissionKdsDeviceView)).Methods(http.MethodGet)
	router.HandleFunc("/kds/devices", kdsDeviceRouter.authMiddleware.RequirePermission(kdsDeviceRouter.handler.RegisterKdsDevice, domain.PermissionKdsDeviceManage)).Methods(http.MethodPost, http.MethodOptions)
	router.HandleFunc("/kds/devices/{kdsDeviceId}", kdsDeviceRouter.authMiddleware.RequirePermission(kdsDeviceRouter.handler.DeleteKdsDeviceById, domain.PermissionKdsDeviceManage)).Methods(http.MethodDelete, http.MethodOptions)
	router.HandleFunc("/kds/devices/{kdsDeviceId}/test-notification", kdsDeviceRouter.authMiddleware.RequirePermission(kdsDeviceRouter.handler.SendTestNotification, domain.PermissionKdsDeviceManage)).Methods(http.MethodPost, http.MethodOptions)
}
