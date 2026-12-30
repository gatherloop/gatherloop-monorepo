package restapi_test

import (
	"apps/api/presentation/restapi"
	"bytes"
	"crypto/hmac"
	"crypto/sha256"
	"crypto/sha512"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func computeDokuSymmetricSignature(t *testing.T, secret, method, path, timestamp string, body []byte) string {
	t.Helper()

	var compact bytes.Buffer
	require.NoError(t, json.Compact(&compact, body))

	digest := sha256.Sum256(compact.Bytes())
	digestHex := strings.ToLower(hex.EncodeToString(digest[:]))

	stringToSign := method + ":" + path + ":" + ":" + digestHex + ":" + timestamp
	mac := hmac.New(sha512.New, []byte(secret))
	mac.Write([]byte(stringToSign))
	return base64.StdEncoding.EncodeToString(mac.Sum(nil))
}

func TestVerifyDokuSignature_ValidSignaturePassesThroughWithBodyIntact(t *testing.T) {
	t.Setenv("DOKU_CLIENT_SECRET", "test-client-secret")

	method := http.MethodPost
	path := "/payments/doku/notification"
	body := []byte(`{"originalPartnerReferenceNo":"ORD1"}`)
	timestamp := time.Now().Format("2006-01-02T15:04:05.000Z07:00")
	signature := computeDokuSymmetricSignature(t, "test-client-secret", method, path, timestamp, body)

	var bodyInHandler []byte
	nextCalled := false
	next := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		nextCalled = true
		bodyInHandler, _ = io.ReadAll(r.Body)
		w.WriteHeader(http.StatusOK)
	})

	req := httptest.NewRequest(method, path, bytes.NewReader(body))
	req.Header.Set("X-TIMESTAMP", timestamp)
	req.Header.Set("X-SIGNATURE", signature)
	w := httptest.NewRecorder()

	restapi.VerifyDokuSignature(next).ServeHTTP(w, req)

	assert.True(t, nextCalled)
	assert.Equal(t, http.StatusOK, w.Code)
	assert.Equal(t, string(body), string(bodyInHandler))
}

func TestVerifyDokuSignature_InvalidSignatureIsRejected(t *testing.T) {
	t.Setenv("DOKU_CLIENT_SECRET", "test-client-secret")

	nextCalled := false
	next := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		nextCalled = true
	})

	req := httptest.NewRequest(http.MethodPost, "/payments/doku/notification", bytes.NewBufferString(`{"originalPartnerReferenceNo":"ORD1"}`))
	req.Header.Set("X-TIMESTAMP", time.Now().Format("2006-01-02T15:04:05.000Z07:00"))
	req.Header.Set("X-SIGNATURE", "dGFtcGVyZWQtc2lnbmF0dXJl")
	w := httptest.NewRecorder()

	restapi.VerifyDokuSignature(next).ServeHTTP(w, req)

	assert.False(t, nextCalled)
	assert.Equal(t, http.StatusUnauthorized, w.Code)
}

func TestVerifyDokuSignature_TamperedBodyIsRejected(t *testing.T) {
	t.Setenv("DOKU_CLIENT_SECRET", "test-client-secret")

	method := http.MethodPost
	path := "/payments/doku/notification"
	originalBody := []byte(`{"originalPartnerReferenceNo":"ORD1","amount":{"value":"10000.00","currency":"IDR"}}`)
	timestamp := time.Now().Format("2006-01-02T15:04:05.000Z07:00")
	signature := computeDokuSymmetricSignature(t, "test-client-secret", method, path, timestamp, originalBody)

	tamperedBody := []byte(`{"originalPartnerReferenceNo":"ORD1","amount":{"value":"999999.00","currency":"IDR"}}`)

	nextCalled := false
	next := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { nextCalled = true })

	req := httptest.NewRequest(method, path, bytes.NewReader(tamperedBody))
	req.Header.Set("X-TIMESTAMP", timestamp)
	req.Header.Set("X-SIGNATURE", signature)
	w := httptest.NewRecorder()

	restapi.VerifyDokuSignature(next).ServeHTTP(w, req)

	assert.False(t, nextCalled)
	assert.Equal(t, http.StatusUnauthorized, w.Code)
}

func TestVerifyDokuSignature_MissingTimestampIsRejected(t *testing.T) {
	t.Setenv("DOKU_CLIENT_SECRET", "test-client-secret")

	nextCalled := false
	next := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { nextCalled = true })

	req := httptest.NewRequest(http.MethodPost, "/payments/doku/notification", bytes.NewBufferString(`{"originalPartnerReferenceNo":"ORD1"}`))
	req.Header.Set("X-SIGNATURE", "anything")
	w := httptest.NewRecorder()

	restapi.VerifyDokuSignature(next).ServeHTTP(w, req)

	assert.False(t, nextCalled)
	assert.Equal(t, http.StatusUnauthorized, w.Code)
}

func TestVerifyDokuSignature_MalformedTimestampIsRejected(t *testing.T) {
	t.Setenv("DOKU_CLIENT_SECRET", "test-client-secret")

	nextCalled := false
	next := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { nextCalled = true })

	req := httptest.NewRequest(http.MethodPost, "/payments/doku/notification", bytes.NewBufferString(`{"originalPartnerReferenceNo":"ORD1"}`))
	req.Header.Set("X-TIMESTAMP", "not-a-timestamp")
	req.Header.Set("X-SIGNATURE", "anything")
	w := httptest.NewRecorder()

	restapi.VerifyDokuSignature(next).ServeHTTP(w, req)

	assert.False(t, nextCalled)
	assert.Equal(t, http.StatusUnauthorized, w.Code)
}

func TestVerifyDokuSignature_ClockSkewIsRejected(t *testing.T) {
	t.Setenv("DOKU_CLIENT_SECRET", "test-client-secret")

	method := http.MethodPost
	path := "/payments/doku/notification"
	body := []byte(`{"originalPartnerReferenceNo":"ORD1"}`)
	staleTimestamp := time.Now().Add(-10 * time.Minute).Format("2006-01-02T15:04:05.000Z07:00")
	signature := computeDokuSymmetricSignature(t, "test-client-secret", method, path, staleTimestamp, body)

	nextCalled := false
	next := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { nextCalled = true })

	req := httptest.NewRequest(method, path, bytes.NewReader(body))
	req.Header.Set("X-TIMESTAMP", staleTimestamp)
	req.Header.Set("X-SIGNATURE", signature)
	w := httptest.NewRecorder()

	restapi.VerifyDokuSignature(next).ServeHTTP(w, req)

	assert.False(t, nextCalled)
	assert.Equal(t, http.StatusUnauthorized, w.Code)
}

func TestVerifyDokuSignature_WithinSkewWindowIsAccepted(t *testing.T) {
	t.Setenv("DOKU_CLIENT_SECRET", "test-client-secret")

	method := http.MethodPost
	path := "/payments/doku/notification"
	body := []byte(`{"originalPartnerReferenceNo":"ORD1"}`)
	timestamp := time.Now().Add(-4*time.Minute - 30*time.Second).Format("2006-01-02T15:04:05.000Z07:00")
	signature := computeDokuSymmetricSignature(t, "test-client-secret", method, path, timestamp, body)

	nextCalled := false
	next := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		nextCalled = true
		w.WriteHeader(http.StatusOK)
	})

	req := httptest.NewRequest(method, path, bytes.NewReader(body))
	req.Header.Set("X-TIMESTAMP", timestamp)
	req.Header.Set("X-SIGNATURE", signature)
	w := httptest.NewRecorder()

	restapi.VerifyDokuSignature(next).ServeHTTP(w, req)

	assert.True(t, nextCalled)
	assert.Equal(t, http.StatusOK, w.Code)
}
