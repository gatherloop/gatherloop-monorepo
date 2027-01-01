package restapi

import (
	"apps/api/domain"
	"net/http"

	"github.com/gorilla/mux"
)

type TicketRouter struct {
	handler        TicketHandler
	authMiddleware AuthMiddleware
}

func NewTicketRouter(handler TicketHandler, authMiddleware AuthMiddleware) TicketRouter {
	return TicketRouter{handler: handler, authMiddleware: authMiddleware}
}

func (ticketRouter TicketRouter) AddRouter(router *mux.Router) {
	router.HandleFunc("/tickets", ticketRouter.authMiddleware.RequirePermission(ticketRouter.handler.GetTicketList, domain.PermissionTicketView, domain.PermissionRentalCheckin)).Methods(http.MethodGet)
	router.HandleFunc("/tickets/{ticketId}", ticketRouter.authMiddleware.RequirePermission(ticketRouter.handler.GetTicketById, domain.PermissionTicketView, domain.PermissionRentalCheckin)).Methods(http.MethodGet)
	router.HandleFunc("/tickets/{ticketId}", ticketRouter.authMiddleware.RequirePermission(ticketRouter.handler.DeleteTicketById, domain.PermissionTicketDelete)).Methods(http.MethodDelete)
	router.HandleFunc("/tickets/{ticketId}", ticketRouter.authMiddleware.RequirePermission(ticketRouter.handler.UpdateTicketById, domain.PermissionTicketUpdate)).Methods(http.MethodPut, http.MethodOptions)
	router.HandleFunc("/tickets", ticketRouter.authMiddleware.RequirePermission(ticketRouter.handler.CreateTicket, domain.PermissionTicketCreate)).Methods(http.MethodPost, http.MethodOptions)
}
