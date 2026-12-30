package restapi

import (
	"apps/api/domain"
	"net/http"

	"github.com/gorilla/mux"
)

type PaymentVerificationRouter struct {
	handler        PaymentVerificationHandler
	authMiddleware AuthMiddleware
}

func NewPaymentVerificationRouter(handler PaymentVerificationHandler, authMiddleware AuthMiddleware) PaymentVerificationRouter {
	return PaymentVerificationRouter{handler: handler, authMiddleware: authMiddleware}
}

func (paymentVerificationRouter PaymentVerificationRouter) AddRouter(router *mux.Router) {
	router.HandleFunc("/transactions/{transactionId}/verification", paymentVerificationRouter.authMiddleware.RequirePermission(paymentVerificationRouter.handler.GetVerification, domain.PermissionTransactionVerify)).Methods(http.MethodGet)
	router.HandleFunc("/transactions/{transactionId}/verification/approve", paymentVerificationRouter.authMiddleware.RequirePermission(paymentVerificationRouter.handler.Approve, domain.PermissionTransactionVerify)).Methods(http.MethodPut, http.MethodOptions)
	router.HandleFunc("/transactions/{transactionId}/verification/reject", paymentVerificationRouter.authMiddleware.RequirePermission(paymentVerificationRouter.handler.Reject, domain.PermissionTransactionVerify)).Methods(http.MethodPut, http.MethodOptions)
}
