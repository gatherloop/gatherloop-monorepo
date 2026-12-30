package restapi

import (
	"apps/api/domain"
	"apps/api/utils"
	"apps/api/utils/logger"
	"context"
	"fmt"
	apiContract "libs/api-contract"
	"log/slog"
	"net/http"
	"strings"

	"github.com/golang-jwt/jwt/v5"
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

		token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
			if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
				return nil, fmt.Errorf("unexpected signing method: %v", token.Header["alg"])
			}
			return []byte(utils.GetEnv().JwtSecret), nil
		})

		if err != nil {
			log := logger.FromCtx(r.Context(), slog.Default())
			log.WarnContext(r.Context(), "authentication failed",
				slog.String("error", err.Error()),
			)
			WriteError(r.Context(), w, apiContract.Error{Code: apiContract.UNAUTHORIZED, Message: "Credential Error"})
			return
		}

		if claims, ok := token.Claims.(jwt.MapClaims); ok {
			if id, ok := claims["id"].(float64); ok {
				r = r.WithContext(WithUserId(r.Context(), int64(id)))
			}
		}

		next.ServeHTTP(w, r)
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

type AuthMiddleware struct {
	usecase domain.AuthUsecase
}

func NewAuthMiddleware(usecase domain.AuthUsecase) AuthMiddleware {
	return AuthMiddleware{usecase: usecase}
}

func (middleware AuthMiddleware) RequirePermission(next http.HandlerFunc, anyOf ...domain.Permission) http.HandlerFunc {
	return CheckAuth(func(w http.ResponseWriter, r *http.Request) {
		ctx := r.Context()

		userId, ok := GetUserIdFromContext(ctx)
		if !ok {
			WriteError(ctx, w, apiContract.Error{Code: apiContract.UNAUTHORIZED, Message: "Credential Error"})
			return
		}

		if err := middleware.usecase.Authorize(ctx, userId, anyOf); err != nil {
			WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(err.Type), Message: err.Message})
			return
		}

		next(w, r)
	})
}
