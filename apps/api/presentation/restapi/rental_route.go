package restapi

import (
	"apps/api/domain"
	"net/http"

	"github.com/gorilla/mux"
)

type RentalRouter struct {
	handler        RentalHandler
	authMiddleware AuthMiddleware
}

func NewRentalRouter(handler RentalHandler, authMiddleware AuthMiddleware) RentalRouter {
	return RentalRouter{handler: handler, authMiddleware: authMiddleware}
}

func (rentalRouter RentalRouter) AddRouter(router *mux.Router) {
	router.HandleFunc("/rentals", rentalRouter.authMiddleware.RequirePermission(rentalRouter.handler.GetRentalList, domain.PermissionRentalView)).Methods(http.MethodGet)
	router.HandleFunc("/rentals/{rentalId}", rentalRouter.authMiddleware.RequirePermission(rentalRouter.handler.GetRentalById, domain.PermissionRentalView)).Methods(http.MethodGet)
	router.HandleFunc("/rentals/{rentalId}", rentalRouter.authMiddleware.RequirePermission(rentalRouter.handler.DeleteRentalById, domain.PermissionRentalDelete)).Methods(http.MethodDelete)
	router.HandleFunc("/rentals/checkin", rentalRouter.authMiddleware.RequirePermission(rentalRouter.handler.CheckinRentals, domain.PermissionRentalCheckin)).Methods(http.MethodPost, http.MethodOptions)
	router.HandleFunc("/rentals/checkout", rentalRouter.authMiddleware.RequirePermission(rentalRouter.handler.CheckoutRentals, domain.PermissionRentalCheckout)).Methods(http.MethodPost, http.MethodOptions)
}
