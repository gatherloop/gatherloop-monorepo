package restapi

import (
	"apps/api/domain"
	"net/http"

	"github.com/gorilla/mux"
)

type CouponRouter struct {
	handler        CouponHandler
	authMiddleware AuthMiddleware
}

func NewCouponRouter(handler CouponHandler, authMiddleware AuthMiddleware) CouponRouter {
	return CouponRouter{handler: handler, authMiddleware: authMiddleware}
}

func (couponRouter CouponRouter) AddRouter(router *mux.Router) {
	router.HandleFunc("/coupons", couponRouter.authMiddleware.RequirePermission(couponRouter.handler.GetCouponList, domain.PermissionCouponView, domain.PermissionTransactionCreate, domain.PermissionTransactionUpdate)).Methods(http.MethodGet)
	router.HandleFunc("/coupons/{couponId}", couponRouter.authMiddleware.RequirePermission(couponRouter.handler.GetCouponById, domain.PermissionCouponView, domain.PermissionTransactionCreate, domain.PermissionTransactionUpdate)).Methods(http.MethodGet)
	router.HandleFunc("/coupons/{couponId}", couponRouter.authMiddleware.RequirePermission(couponRouter.handler.DeleteCouponById, domain.PermissionCouponDelete)).Methods(http.MethodDelete)
	router.HandleFunc("/coupons/{couponId}", couponRouter.authMiddleware.RequirePermission(couponRouter.handler.UpdateCouponById, domain.PermissionCouponUpdate)).Methods(http.MethodPut, http.MethodOptions)
	router.HandleFunc("/coupons", couponRouter.authMiddleware.RequirePermission(couponRouter.handler.CreateCoupon, domain.PermissionCouponCreate)).Methods(http.MethodPost, http.MethodOptions)
}
