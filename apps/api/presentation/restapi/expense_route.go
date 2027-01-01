package restapi

import (
	"apps/api/domain"
	"net/http"

	"github.com/gorilla/mux"
)

type ExpenseRouter struct {
	handler        ExpenseHandler
	authMiddleware AuthMiddleware
}

func NewExpenseRouter(handler ExpenseHandler, authMiddleware AuthMiddleware) ExpenseRouter {
	return ExpenseRouter{handler: handler, authMiddleware: authMiddleware}
}

func (expenseRouter ExpenseRouter) AddRouter(router *mux.Router) {
	router.HandleFunc("/expenses", expenseRouter.authMiddleware.RequirePermission(expenseRouter.handler.GetExpenseList, domain.PermissionExpenseView)).Methods(http.MethodGet)
	router.HandleFunc("/expenses/statistics", expenseRouter.authMiddleware.RequirePermission(expenseRouter.handler.GetExpenseStatistics, domain.PermissionDashboardView)).Methods(http.MethodGet)
	router.HandleFunc("/expenses/{expenseId}", expenseRouter.authMiddleware.RequirePermission(expenseRouter.handler.GetExpenseById, domain.PermissionExpenseView)).Methods(http.MethodGet)
	router.HandleFunc("/expenses/{expenseId}", expenseRouter.authMiddleware.RequirePermission(expenseRouter.handler.UpdateExpenseById, domain.PermissionExpenseUpdate)).Methods(http.MethodPut, http.MethodOptions)
	router.HandleFunc("/expenses/{expenseId}", expenseRouter.authMiddleware.RequirePermission(expenseRouter.handler.DeleteExpenseById, domain.PermissionExpenseDelete)).Methods(http.MethodDelete)
	router.HandleFunc("/expenses", expenseRouter.authMiddleware.RequirePermission(expenseRouter.handler.CreateExpense, domain.PermissionExpenseCreate)).Methods(http.MethodPost, http.MethodOptions)
}
