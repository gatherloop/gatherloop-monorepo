package restapi

import (
	"apps/api/domain"
	"net/http"

	"github.com/gorilla/mux"
)

type BudgetRouter struct {
	handler        BudgetHandler
	authMiddleware AuthMiddleware
}

func NewBudgetRouter(handler BudgetHandler, authMiddleware AuthMiddleware) BudgetRouter {
	return BudgetRouter{handler: handler, authMiddleware: authMiddleware}
}

func (budgetRouter BudgetRouter) AddRouter(router *mux.Router) {
	router.HandleFunc("/budgets", budgetRouter.authMiddleware.RequirePermission(budgetRouter.handler.GetBudgetList, domain.PermissionBudgetView, domain.PermissionDashboardView, domain.PermissionExpenseView)).Methods(http.MethodGet)
	router.HandleFunc("/budgets/{budgetId}", budgetRouter.authMiddleware.RequirePermission(budgetRouter.handler.GetBudgetById, domain.PermissionBudgetView, domain.PermissionDashboardView, domain.PermissionExpenseView)).Methods(http.MethodGet)
	router.HandleFunc("/budgets/{budgetId}", budgetRouter.authMiddleware.RequirePermission(budgetRouter.handler.DeleteBudgetById, domain.PermissionBudgetDelete)).Methods(http.MethodDelete)
	router.HandleFunc("/budgets/{budgetId}", budgetRouter.authMiddleware.RequirePermission(budgetRouter.handler.UpdateBudgetById, domain.PermissionBudgetUpdate)).Methods(http.MethodPut, http.MethodOptions)
	router.HandleFunc("/budgets", budgetRouter.authMiddleware.RequirePermission(budgetRouter.handler.CreateBudget, domain.PermissionBudgetCreate)).Methods(http.MethodPost, http.MethodOptions)
}
