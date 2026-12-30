package restapi

import (
	"apps/api/domain"
	"net/http"

	"github.com/gorilla/mux"
)

type CalculationRouter struct {
	handler        CalculationHandler
	authMiddleware AuthMiddleware
}

func NewCalculationRouter(handler CalculationHandler, authMiddleware AuthMiddleware) CalculationRouter {
	return CalculationRouter{handler: handler, authMiddleware: authMiddleware}
}

func (expenseRouter CalculationRouter) AddRouter(router *mux.Router) {
	router.HandleFunc("/calculations", expenseRouter.authMiddleware.RequirePermission(expenseRouter.handler.GetCalculationList, domain.PermissionCalculationView)).Methods(http.MethodGet)
	router.HandleFunc("/calculations/{calculationId}", expenseRouter.authMiddleware.RequirePermission(expenseRouter.handler.GetCalculationById, domain.PermissionCalculationView)).Methods(http.MethodGet)
	router.HandleFunc("/calculations/{calculationId}", expenseRouter.authMiddleware.RequirePermission(expenseRouter.handler.UpdateCalculationById, domain.PermissionCalculationUpdate)).Methods(http.MethodPut, http.MethodOptions)
	router.HandleFunc("/calculations/{calculationId}", expenseRouter.authMiddleware.RequirePermission(expenseRouter.handler.DeleteCalculationById, domain.PermissionCalculationDelete)).Methods(http.MethodDelete)
	router.HandleFunc("/calculations/{calculationId}/complete", expenseRouter.authMiddleware.RequirePermission(expenseRouter.handler.CompleteCalculationById, domain.PermissionCalculationComplete)).Methods(http.MethodPut, http.MethodOptions)
	router.HandleFunc("/calculations", expenseRouter.authMiddleware.RequirePermission(expenseRouter.handler.CreateCalculation, domain.PermissionCalculationCreate)).Methods(http.MethodPost, http.MethodOptions)
}
