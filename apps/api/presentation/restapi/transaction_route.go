package restapi

import (
	"apps/api/domain"
	"net/http"

	"github.com/gorilla/mux"
)

type TransactionRouter struct {
	handler        TransactionHandler
	authMiddleware AuthMiddleware
}

func NewTransactionRouter(handler TransactionHandler, authMiddleware AuthMiddleware) TransactionRouter {
	return TransactionRouter{handler: handler, authMiddleware: authMiddleware}
}

func (transactionRouter TransactionRouter) AddRouter(router *mux.Router) {
	router.HandleFunc("/transactions", transactionRouter.authMiddleware.RequirePermission(transactionRouter.handler.GetTransactionList, domain.PermissionTransactionView)).Methods(http.MethodGet)
	router.HandleFunc("/transactions/statistics", transactionRouter.authMiddleware.RequirePermission(transactionRouter.handler.GetTransactionStatistics, domain.PermissionDashboardView)).Methods(http.MethodGet)
	router.HandleFunc("/transactions/{transactionId}", transactionRouter.authMiddleware.RequirePermission(transactionRouter.handler.GetTransactionById, domain.PermissionTransactionView)).Methods(http.MethodGet)
	router.HandleFunc("/transactions/{transactionId}", transactionRouter.authMiddleware.RequirePermission(transactionRouter.handler.UpdateTransactionById, domain.PermissionTransactionUpdate)).Methods(http.MethodPut, http.MethodOptions)
	router.HandleFunc("/transactions/{transactionId}", transactionRouter.authMiddleware.RequirePermission(transactionRouter.handler.DeleteTransactionById, domain.PermissionTransactionDelete)).Methods(http.MethodDelete)
	router.HandleFunc("/transactions/{transactionId}/pay", transactionRouter.authMiddleware.RequirePermission(transactionRouter.handler.PayTransaction, domain.PermissionTransactionPay)).Methods(http.MethodPut, http.MethodOptions)
	router.HandleFunc("/transactions/{transactionId}/unpay", transactionRouter.authMiddleware.RequirePermission(transactionRouter.handler.UnpayTransaction, domain.PermissionTransactionUnpay)).Methods(http.MethodPut, http.MethodOptions)
	router.HandleFunc("/transactions/{transactionId}/complete", transactionRouter.authMiddleware.RequirePermission(transactionRouter.handler.CompleteTransaction, domain.PermissionTransactionComplete)).Methods(http.MethodPut, http.MethodOptions)
	router.HandleFunc("/transactions/{transactionId}/uncomplete", transactionRouter.authMiddleware.RequirePermission(transactionRouter.handler.UncompleteTransaction, domain.PermissionTransactionUncomplete)).Methods(http.MethodPut, http.MethodOptions)
	router.HandleFunc("/transactions", transactionRouter.authMiddleware.RequirePermission(transactionRouter.handler.CreateTransaction, domain.PermissionTransactionCreate)).Methods(http.MethodPost, http.MethodOptions)
}
