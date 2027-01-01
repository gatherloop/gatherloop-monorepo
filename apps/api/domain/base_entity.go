package domain

type SortBy int

const (
	CreatedAt SortBy = iota
	Name
)

type Order int

const (
	Ascending Order = iota
	Descending
)

type ErrorType int

const (
	BadRequest ErrorType = iota
	Unauthorized
	Forbidden
	NotFound
	InternalServerError
	BadGateway
)

type ErrorReason int

const (
	ErrorReasonNone ErrorReason = iota
	ErrorReasonWhatsappNumberInvalid
	ErrorReasonWhatsappNumberNotRegistered
	ErrorReasonOutsideOperationalHours
)

type Error struct {
	Type    ErrorType
	Message string
	Reason  ErrorReason
}
