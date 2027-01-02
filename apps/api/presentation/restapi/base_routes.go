package restapi

import "github.com/gorilla/mux"

type Handlers struct {
	Auth                AuthHandler
	Profile             ProfileHandler
	Budget              BudgetHandler
	Category            CategoryHandler
	GameCategory        GameCategoryHandler
	Game                GameHandler
	Tag                 TagHandler
	Coupon              CouponHandler
	Ticket              TicketHandler
	Table               TableHandler
	Cart                CartHandler
	Customer            CustomerHandler
	Payment             PaymentHandler
	PaymentVerification PaymentVerificationHandler
	Expense             ExpenseHandler
	Material            MaterialHandler
	Supplier            SupplierHandler
	Variant             VariantHandler
	Product             ProductHandler
	Transaction         TransactionHandler
	Wallet              WalletHandler
	Calculation         CalculationHandler
	Rental              RentalHandler
	StockCheck          StockCheckHandler
	Availability        AvailabilityHandler
	Public              PublicHandler
	KdsDevice           KdsDeviceHandler
	Role                RoleHandler
	User                UserHandler
	OperationalHours    OperationalHoursHandler
}

func AddRoutes(router *mux.Router, handlers Handlers, authMiddleware AuthMiddleware) {
	NewAuthRouter(handlers.Auth).AddRouter(router)
	NewProfileRouter(handlers.Profile).AddRouter(router)
	NewBudgetRouter(handlers.Budget, authMiddleware).AddRouter(router)
	NewCategoryRouter(handlers.Category, authMiddleware).AddRouter(router)
	NewGameCategoryRouter(handlers.GameCategory, authMiddleware).AddRouter(router)
	NewGameRouter(handlers.Game, authMiddleware).AddRouter(router)
	NewTagRouter(handlers.Tag, authMiddleware).AddRouter(router)
	NewCouponRouter(handlers.Coupon, authMiddleware).AddRouter(router)
	NewTicketRouter(handlers.Ticket, authMiddleware).AddRouter(router)
	NewTableRouter(handlers.Table, authMiddleware).AddRouter(router)
	NewCartRouter(handlers.Cart).AddRouter(router)
	NewCustomerRouter(handlers.Customer).AddRouter(router)
	NewPaymentRouter(handlers.Payment).AddRouter(router)
	NewPaymentVerificationRouter(handlers.PaymentVerification, authMiddleware).AddRouter(router)
	NewExpenseRouter(handlers.Expense, authMiddleware).AddRouter(router)
	NewMaterialRouter(handlers.Material, authMiddleware).AddRouter(router)
	NewSupplierRouter(handlers.Supplier, authMiddleware).AddRouter(router)
	NewVariantRouter(handlers.Variant, authMiddleware).AddRouter(router)
	NewProductRouter(handlers.Product, authMiddleware).AddRouter(router)
	NewTransactionRouter(handlers.Transaction, authMiddleware).AddRouter(router)
	NewWalletRouter(handlers.Wallet, authMiddleware).AddRouter(router)
	NewCalculationRouter(handlers.Calculation, authMiddleware).AddRouter(router)
	NewRentalRouter(handlers.Rental, authMiddleware).AddRouter(router)
	NewStockCheckRouter(handlers.StockCheck, authMiddleware).AddRouter(router)
	NewAvailabilityRouter(handlers.Availability, authMiddleware).AddRouter(router)
	NewPublicRouter(handlers.Public).AddRouter(router)
	NewKdsDeviceRouter(handlers.KdsDevice, authMiddleware).AddRouter(router)
	NewRoleRouter(handlers.Role, authMiddleware).AddRouter(router)
	NewUserRouter(handlers.User, authMiddleware).AddRouter(router)
	NewOperationalHoursRouter(handlers.OperationalHours, authMiddleware).AddRouter(router)
}
