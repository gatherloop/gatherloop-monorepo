package restapi

import (
	"apps/api/domain"
	"apps/api/utils/logger"
	"context"
	apiContract "libs/api-contract"
	"log/slog"
	"net/http"
	"strings"
)

func CheckAuth(next http.HandlerFunc) http.HandlerFunc {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		authorizationToken := ""

		cookie, err := r.Cookie("Authorization")
		if err != nil {
			authorizationToken = r.Header.Get("Authorization")
		} else {
			authorizationToken = cookie.Value
		}

		tokenSplit := strings.Split(authorizationToken, " ")

		tokenString := ""
		if len(tokenSplit) > 1 {
			tokenString = tokenSplit[1]
		}

		accessToken, tokenErr := domain.ParseAccessToken(tokenString)
		if tokenErr != nil {
			log := logger.FromCtx(r.Context(), slog.Default())
			log.WarnContext(r.Context(), "authentication failed",
				slog.String("error", tokenErr.Message),
			)
			WriteError(r.Context(), w, apiContract.Error{Code: apiContract.UNAUTHORIZED, Message: "Credential Error"})
			return
		}

		ctx := WithUserId(r.Context(), accessToken.UserId)
		next.ServeHTTP(w, r.WithContext(withRole(ctx, accessToken.Role)))
	})
}

type userIdContextKey struct{}

func WithUserId(ctx context.Context, userId int64) context.Context {
	return context.WithValue(ctx, userIdContextKey{}, userId)
}

func GetUserIdFromContext(ctx context.Context) (int64, bool) {
	userId, ok := ctx.Value(userIdContextKey{}).(int64)
	return userId, ok
}

type roleContextKey struct{}

func withRole(ctx context.Context, role domain.Role) context.Context {
	return context.WithValue(ctx, roleContextKey{}, role)
}

func getRoleFromContext(ctx context.Context) domain.Role {
	role, _ := ctx.Value(roleContextKey{}).(domain.Role)
	return role
}

type AuthMiddleware struct {
	usecase domain.AuthUsecase
}

func NewAuthMiddleware(usecase domain.AuthUsecase) AuthMiddleware {
	return AuthMiddleware{usecase: usecase}
}

func (middleware AuthMiddleware) RequirePermission(next http.HandlerFunc, anyOf ...domain.Permission) http.HandlerFunc {
	return CheckAuth(func(w http.ResponseWriter, r *http.Request) {
		ctx := r.Context()

		if err := middleware.usecase.Authorize(getRoleFromContext(ctx), anyOf); err != nil {
			WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(err.Type), Message: err.Message})
			return
		}

		next(w, r)
	})
}

func (middleware AuthMiddleware) RequireSuperAdmin(next http.HandlerFunc) http.HandlerFunc {
	return CheckAuth(func(w http.ResponseWriter, r *http.Request) {
		ctx := r.Context()

		userId, _ := GetUserIdFromContext(ctx)
		if err := middleware.usecase.AuthorizeSuperAdmin(ctx, userId); err != nil {
			WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(err.Type), Message: err.Message})
			return
		}

		next(w, r)
	})
}
