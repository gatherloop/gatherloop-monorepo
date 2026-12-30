package restapi

import (
	apiContract "libs/api-contract"
	"net/http"
	"regexp"
)

var sessionIdPattern = regexp.MustCompile(`^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-4[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$`)

func RequireSessionId(next http.HandlerFunc) http.HandlerFunc {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		sessionId := r.Header.Get("X-Session-Id")
		if !sessionIdPattern.MatchString(sessionId) {
			WriteError(r.Context(), w, apiContract.Error{Code: apiContract.BAD_REQUEST, Message: "X-Session-Id header must be a valid UUIDv4"})
			return
		}

		next.ServeHTTP(w, r)
	})
}
