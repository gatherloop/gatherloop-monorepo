package restapi

import (
	"apps/api/domain"
	"encoding/base64"
	"encoding/json"
	apiContract "libs/api-contract"
	"net/http"
	"time"
)

const (
	accessTokenCookie  = "Authorization"
	refreshTokenCookie = "RefreshToken"
	userInfoCookie     = "UserInfo"
)

type AuthHandler struct {
	usecase domain.AuthUsecase
}

func NewAuthHandler(usecase domain.AuthUsecase) AuthHandler {
	return AuthHandler{usecase: usecase}
}

func (handler AuthHandler) Login(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	loginRequest, err := GetLoginRequest(r)
	if err != nil {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.BAD_REQUEST, Message: err.Error()})
		return
	}

	session, usecaseErr := handler.usecase.Login(ctx, ToLoginRequest(loginRequest))
	if usecaseErr != nil {
		WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(usecaseErr.Type), Message: usecaseErr.Message})
		return
	}

	if err := setSessionCookies(w, session); err != nil {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.INTERNAL_SERVER_ERROR, Message: err.Error()})
		return
	}

	response := apiContract.AuthLoginResponse{Data: session.AccessToken, UserInfo: ToApiUserInfo(session.User)}
	if loginRequest.GetIncludeRefreshToken() {
		response.RefreshToken = &session.RefreshToken
	}
	WriteResponse(w, response)
}

func (handler AuthHandler) Refresh(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	session, usecaseErr := handler.usecase.RefreshSession(ctx, GetRefreshToken(r))
	if usecaseErr != nil {
		if usecaseErr.Type == domain.Unauthorized {
			clearSessionCookies(w)
		}
		WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(usecaseErr.Type), Message: usecaseErr.Message})
		return
	}

	if err := setSessionCookies(w, session); err != nil {
		WriteError(ctx, w, apiContract.Error{Code: apiContract.INTERNAL_SERVER_ERROR, Message: err.Error()})
		return
	}

	WriteResponse(w, apiContract.AuthRefreshResponse{Data: session.AccessToken, UserInfo: ToApiUserInfo(session.User)})
}

func (handler AuthHandler) Logout(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	clearSessionCookies(w)

	if err := handler.usecase.Logout(ctx, GetRefreshToken(r)); err != nil {
		WriteError(ctx, w, apiContract.Error{Code: ToErrorCode(err.Type), Message: err.Message})
		return
	}

	WriteResponse(w, apiContract.SuccessResponse{Success: true})
}

func setSessionCookies(w http.ResponseWriter, session domain.Session) error {
	userInfo, err := json.Marshal(ToApiUserInfo(session.User))
	if err != nil {
		return err
	}

	http.SetCookie(w, &http.Cookie{
		Name:     accessTokenCookie,
		Value:    "Bearer " + session.AccessToken,
		Path:     "/",
		HttpOnly: true,
		Secure:   true,
	})
	http.SetCookie(w, &http.Cookie{
		Name:     refreshTokenCookie,
		Value:    session.RefreshToken,
		Path:     "/",
		HttpOnly: true,
		Secure:   true,
		SameSite: http.SameSiteLaxMode,
		Expires:  session.RefreshExpiresAt,
	})
	http.SetCookie(w, &http.Cookie{
		Name:     userInfoCookie,
		Value:    base64.RawURLEncoding.EncodeToString(userInfo),
		Path:     "/",
		Secure:   true,
		SameSite: http.SameSiteLaxMode,
		Expires:  session.RefreshExpiresAt,
	})
	return nil
}

func clearSessionCookies(w http.ResponseWriter) {
	for _, name := range []string{accessTokenCookie, refreshTokenCookie, userInfoCookie} {
		http.SetCookie(w, &http.Cookie{
			Name:     name,
			Path:     "/",
			HttpOnly: name != userInfoCookie,
			Secure:   true,
			Expires:  time.Unix(0, 0),
		})
	}
}
