package restapi

import (
	"apps/api/domain"
	"net/http"

	"github.com/gorilla/mux"
)

type WalletRouter struct {
	handler        WalletHandler
	authMiddleware AuthMiddleware
}

func NewWalletRouter(handler WalletHandler, authMiddleware AuthMiddleware) WalletRouter {
	return WalletRouter{handler: handler, authMiddleware: authMiddleware}
}

func (walletRouter WalletRouter) AddRouter(router *mux.Router) {
	router.HandleFunc("/wallets", walletRouter.authMiddleware.RequirePermission(walletRouter.handler.GetWalletList, domain.PermissionWalletView, domain.PermissionTransactionView, domain.PermissionExpenseView, domain.PermissionCalculationCreate, domain.PermissionCalculationUpdate)).Methods(http.MethodGet)
	router.HandleFunc("/wallets/{walletId}", walletRouter.authMiddleware.RequirePermission(walletRouter.handler.GetWalletById, domain.PermissionWalletView, domain.PermissionTransactionView, domain.PermissionExpenseView, domain.PermissionCalculationCreate, domain.PermissionCalculationUpdate)).Methods(http.MethodGet)
	router.HandleFunc("/wallets/{walletId}", walletRouter.authMiddleware.RequirePermission(walletRouter.handler.DeleteWalletById, domain.PermissionWalletDelete)).Methods(http.MethodDelete)
	router.HandleFunc("/wallets/{walletId}", walletRouter.authMiddleware.RequirePermission(walletRouter.handler.UpdateWalletById, domain.PermissionWalletUpdate)).Methods(http.MethodPut, http.MethodOptions)
	router.HandleFunc("/wallets", walletRouter.authMiddleware.RequirePermission(walletRouter.handler.CreateWallet, domain.PermissionWalletCreate)).Methods(http.MethodPost, http.MethodOptions)
	router.HandleFunc("/wallets/{walletId}/transfers", walletRouter.authMiddleware.RequirePermission(walletRouter.handler.GetWalletTransferList, domain.PermissionWalletView)).Methods(http.MethodGet)
	router.HandleFunc("/wallets/{walletId}/transfers", walletRouter.authMiddleware.RequirePermission(walletRouter.handler.CreateWalletTransfer, domain.PermissionWalletTransfer)).Methods(http.MethodPost, http.MethodOptions)
}
