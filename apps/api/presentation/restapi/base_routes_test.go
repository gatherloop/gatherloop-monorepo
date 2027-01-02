package restapi_test

import (
	"apps/api/data/mock"
	"apps/api/domain"
	"apps/api/presentation/restapi"
	"net/http"
	"net/http/httptest"
	"regexp"
	"testing"
	"time"

	"github.com/gorilla/mux"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
	"go.uber.org/mock/gomock"
)

var routesWithoutPermission = map[string]bool{
	"POST /auth/login":                           true,
	"POST /auth/refresh":                         true,
	"GET /auth/logout":                           true,
	"GET /profile":                               true,
	"PUT /profile":                               true,
	"GET /carts/current":                         true,
	"PUT /carts/current":                         true,
	"DELETE /carts/current":                      true,
	"POST /carts/current/items":                  true,
	"PUT /carts/current/items/{cartItemId}":      true,
	"DELETE /carts/current/items/{cartItemId}":   true,
	"POST /carts/current/checkout":               true,
	"GET /customers/current":                     true,
	"GET /payments":                              true,
	"GET /payments/{partnerReferenceNo}":         true,
	"POST /payments/{partnerReferenceNo}/cancel": true,
	"POST /payments/doku/notification":           true,
	"GET /public/categories":                     true,
	"GET /public/products":                       true,
	"GET /public/products/{productId}":           true,
	"GET /public/variants":                       true,
	"GET /public/tables/{code}":                  true,
	"GET /public/operational-hours/status":       true,
}

var pathVariable = regexp.MustCompile(`\{[^}]+\}`)

func newRouter(t *testing.T) *mux.Router {
	return newRouterWithStoredUser(t, domain.User{Id: 7}, nil)
}

func newRouterWithStoredUser(t *testing.T, user domain.User, err *domain.Error) *mux.Router {
	t.Setenv("JWT_SECRET", "test-secret")
	repo := mock.NewMockAuthRepoPort(gomock.NewController(t))
	repo.EXPECT().GetUserById(gomock.Any(), int64(7)).Return(user, err).AnyTimes()

	router := mux.NewRouter()
	restapi.AddRoutes(router, restapi.Handlers{}, restapi.NewAuthMiddleware(domain.NewAuthUsecase(repo)))
	return router
}

func signAccessToken(t *testing.T, role domain.Role, expiresAt time.Time) string {
	token, err := domain.AccessToken{UserId: 7, Role: role, ExpiresAt: expiresAt}.Sign()
	require.Nil(t, err)
	return token
}

func requestAs(t *testing.T, router *mux.Router, role domain.Role, method string, path string) (status int, reachedHandler bool) {
	token := signAccessToken(t, role, time.Now().Add(time.Minute))
	req := httptest.NewRequest(method, path, nil)
	req.Header.Set("Authorization", "Bearer "+token)
	w := httptest.NewRecorder()

	defer func() {
		if recover() != nil {
			status, reachedHandler = 0, true
		}
	}()
	router.ServeHTTP(w, req)
	return w.Code, w.Code != http.StatusForbidden && w.Code != http.StatusUnauthorized
}

func TestAddRoutes_EveryRouteOutsideTheListRequiresAPermission(t *testing.T) {
	router := newRouter(t)
	seen := map[string]bool{}
	guarded := 0

	require.NoError(t, router.Walk(func(route *mux.Route, _ *mux.Router, _ []*mux.Route) error {
		template, err := route.GetPathTemplate()
		require.NoError(t, err)
		methods, err := route.GetMethods()
		require.NoError(t, err)

		for _, method := range methods {
			name := method + " " + template
			seen[name] = true
			if method == http.MethodOptions || routesWithoutPermission[name] {
				continue
			}

			guarded++
			path := pathVariable.ReplaceAllString(template, "1")
			status, _ := requestAs(t, router, domain.Role{}, method, path)
			assert.Equal(t, http.StatusForbidden, status, name)

			anonymous := httptest.NewRecorder()
			router.ServeHTTP(anonymous, httptest.NewRequest(method, path, nil))
			assert.Equal(t, http.StatusUnauthorized, anonymous.Code, name)
		}
		return nil
	}))

	assert.NotZero(t, guarded)
	for name := range routesWithoutPermission {
		assert.True(t, seen[name], "%s no longer exists", name)
	}
}

func TestAddRoutes_PermissionDecidesWhichRoutesAreReachable(t *testing.T) {
	tests := []struct {
		permission domain.Permission
		method     string
		path       string
		reachable  bool
	}{
		{domain.PermissionProductView, http.MethodGet, "/products", true},
		{domain.PermissionProductView, http.MethodPost, "/products", false},
		{domain.PermissionProductCreate, http.MethodPost, "/products", true},
		{domain.PermissionProductUpdate, http.MethodPost, "/variants", true},
		{domain.PermissionProductCreate, http.MethodPost, "/variants", false},
		{domain.PermissionTransactionCreate, http.MethodGet, "/products", true},
		{domain.PermissionTransactionCreate, http.MethodGet, "/variants", true},
		{domain.PermissionTransactionCreate, http.MethodGet, "/coupons", true},
		{domain.PermissionTransactionCreate, http.MethodPut, "/products/1", false},
		{domain.PermissionTransactionView, http.MethodGet, "/wallets", true},
		{domain.PermissionTransactionView, http.MethodPut, "/transactions/1/pay", false},
		{domain.PermissionTransactionPay, http.MethodPut, "/transactions/1/pay", true},
		{domain.PermissionTransactionVerify, http.MethodPut, "/transactions/1/verification/approve", true},
		{domain.PermissionTransactionView, http.MethodGet, "/transactions/statistics", false},
		{domain.PermissionDashboardView, http.MethodGet, "/transactions/statistics", true},
		{domain.PermissionDashboardView, http.MethodGet, "/expenses/statistics", true},
		{domain.PermissionDashboardView, http.MethodGet, "/budgets", true},
		{domain.PermissionRentalCheckin, http.MethodGet, "/tickets", true},
		{domain.PermissionExpenseView, http.MethodGet, "/wallets", true},
		{domain.PermissionExpenseView, http.MethodGet, "/budgets", true},
		{domain.PermissionStockCheckCreate, http.MethodGet, "/materials", true},
		{domain.PermissionMaterialCreate, http.MethodGet, "/suppliers", true},
		{domain.PermissionGameCategoryView, http.MethodGet, "/game-categories", true},
		{domain.PermissionGameCategoryView, http.MethodPost, "/game-categories", false},
		{domain.PermissionCategoryView, http.MethodGet, "/game-categories", false},
		{domain.PermissionGameView, http.MethodGet, "/game-categories", false},
		{domain.PermissionGameCreate, http.MethodGet, "/game-categories", true},
		{domain.PermissionGameUpdate, http.MethodGet, "/game-categories", true},
		{domain.PermissionGameCreate, http.MethodPost, "/game-categories", false},
		{domain.PermissionGameView, http.MethodGet, "/games", true},
		{domain.PermissionGameView, http.MethodPost, "/games", false},
		{domain.PermissionGameCategoryView, http.MethodGet, "/games", false},
		{domain.PermissionTagAssign, http.MethodPut, "/tags/1/variants", true},
		{domain.PermissionTagUpdate, http.MethodPut, "/tags/1/variants", false},
		{domain.PermissionWalletUpdate, http.MethodPost, "/wallets/1/transfers", false},
		{domain.PermissionKdsDeviceManage, http.MethodPost, "/kds/devices", true},
	}

	for _, tt := range tests {
		t.Run(string(tt.permission)+" "+tt.method+" "+tt.path, func(t *testing.T) {
			role := domain.Role{Permissions: []domain.Permission{tt.permission}}
			router := newRouter(t)

			_, reachedHandler := requestAs(t, router, role, tt.method, tt.path)

			assert.Equal(t, tt.reachable, reachedHandler)
		})
	}
}
