package domain

import (
	"fmt"
	"time"
)

type Permission string

const (
	PermissionDashboardView Permission = "dashboard.view"

	PermissionTransactionView       Permission = "transaction.view"
	PermissionTransactionCreate     Permission = "transaction.create"
	PermissionTransactionUpdate     Permission = "transaction.update"
	PermissionTransactionDelete     Permission = "transaction.delete"
	PermissionTransactionPay        Permission = "transaction.pay"
	PermissionTransactionUnpay      Permission = "transaction.unpay"
	PermissionTransactionComplete   Permission = "transaction.complete"
	PermissionTransactionUncomplete Permission = "transaction.uncomplete"
	PermissionTransactionVerify     Permission = "transaction.verify"

	PermissionRentalView     Permission = "rental.view"
	PermissionRentalCheckin  Permission = "rental.checkin"
	PermissionRentalCheckout Permission = "rental.checkout"
	PermissionRentalDelete   Permission = "rental.delete"

	PermissionCouponView   Permission = "coupon.view"
	PermissionCouponCreate Permission = "coupon.create"
	PermissionCouponUpdate Permission = "coupon.update"
	PermissionCouponDelete Permission = "coupon.delete"

	PermissionTicketView   Permission = "ticket.view"
	PermissionTicketCreate Permission = "ticket.create"
	PermissionTicketUpdate Permission = "ticket.update"
	PermissionTicketDelete Permission = "ticket.delete"

	PermissionTableView           Permission = "table.view"
	PermissionTableCreate         Permission = "table.create"
	PermissionTableUpdate         Permission = "table.update"
	PermissionTableDelete         Permission = "table.delete"
	PermissionTableRegenerateCode Permission = "table.regenerate_code"

	PermissionCategoryView   Permission = "category.view"
	PermissionCategoryCreate Permission = "category.create"
	PermissionCategoryUpdate Permission = "category.update"
	PermissionCategoryDelete Permission = "category.delete"

	PermissionTagView   Permission = "tag.view"
	PermissionTagCreate Permission = "tag.create"
	PermissionTagUpdate Permission = "tag.update"
	PermissionTagDelete Permission = "tag.delete"
	PermissionTagAssign Permission = "tag.assign"

	PermissionProductView   Permission = "product.view"
	PermissionProductCreate Permission = "product.create"
	PermissionProductUpdate Permission = "product.update"
	PermissionProductDelete Permission = "product.delete"

	PermissionRecipeView Permission = "recipe.view"

	PermissionMaterialView   Permission = "material.view"
	PermissionMaterialCreate Permission = "material.create"
	PermissionMaterialUpdate Permission = "material.update"
	PermissionMaterialDelete Permission = "material.delete"

	PermissionSupplierView   Permission = "supplier.view"
	PermissionSupplierCreate Permission = "supplier.create"
	PermissionSupplierUpdate Permission = "supplier.update"
	PermissionSupplierDelete Permission = "supplier.delete"

	PermissionStockCheckView   Permission = "stock_check.view"
	PermissionStockCheckCreate Permission = "stock_check.create"
	PermissionStockCheckUpdate Permission = "stock_check.update"
	PermissionStockCheckDelete Permission = "stock_check.delete"

	PermissionAvailabilityView   Permission = "availability.view"
	PermissionAvailabilityUpdate Permission = "availability.update"

	PermissionGameView   Permission = "game.view"
	PermissionGameCreate Permission = "game.create"
	PermissionGameUpdate Permission = "game.update"
	PermissionGameDelete Permission = "game.delete"

	PermissionGameCategoryView   Permission = "game_category.view"
	PermissionGameCategoryCreate Permission = "game_category.create"
	PermissionGameCategoryUpdate Permission = "game_category.update"
	PermissionGameCategoryDelete Permission = "game_category.delete"

	PermissionExpenseView   Permission = "expense.view"
	PermissionExpenseCreate Permission = "expense.create"
	PermissionExpenseUpdate Permission = "expense.update"
	PermissionExpenseDelete Permission = "expense.delete"

	PermissionWalletView     Permission = "wallet.view"
	PermissionWalletCreate   Permission = "wallet.create"
	PermissionWalletUpdate   Permission = "wallet.update"
	PermissionWalletDelete   Permission = "wallet.delete"
	PermissionWalletTransfer Permission = "wallet.transfer"

	PermissionCalculationView     Permission = "calculation.view"
	PermissionCalculationCreate   Permission = "calculation.create"
	PermissionCalculationUpdate   Permission = "calculation.update"
	PermissionCalculationDelete   Permission = "calculation.delete"
	PermissionCalculationComplete Permission = "calculation.complete"

	PermissionBudgetView   Permission = "budget.view"
	PermissionBudgetCreate Permission = "budget.create"
	PermissionBudgetUpdate Permission = "budget.update"
	PermissionBudgetDelete Permission = "budget.delete"

	PermissionKdsDeviceView   Permission = "kds_device.view"
	PermissionKdsDeviceManage Permission = "kds_device.manage"

	PermissionOperationalHoursView   Permission = "operational_hours.view"
	PermissionOperationalHoursUpdate Permission = "operational_hours.update"
)

type PermissionModule struct {
	Name        string
	View        Permission
	Permissions []Permission
}

var PermissionModules = []PermissionModule{
	{
		Name: "dashboard",
		View: PermissionDashboardView,
		Permissions: []Permission{
			PermissionDashboardView,
		},
	},
	{
		Name: "transaction",
		View: PermissionTransactionView,
		Permissions: []Permission{
			PermissionTransactionView,
			PermissionTransactionCreate,
			PermissionTransactionUpdate,
			PermissionTransactionDelete,
			PermissionTransactionPay,
			PermissionTransactionUnpay,
			PermissionTransactionComplete,
			PermissionTransactionUncomplete,
			PermissionTransactionVerify,
		},
	},
	{
		Name: "rental",
		View: PermissionRentalView,
		Permissions: []Permission{
			PermissionRentalView,
			PermissionRentalCheckin,
			PermissionRentalCheckout,
			PermissionRentalDelete,
		},
	},
	{
		Name: "coupon",
		View: PermissionCouponView,
		Permissions: []Permission{
			PermissionCouponView,
			PermissionCouponCreate,
			PermissionCouponUpdate,
			PermissionCouponDelete,
		},
	},
	{
		Name: "ticket",
		View: PermissionTicketView,
		Permissions: []Permission{
			PermissionTicketView,
			PermissionTicketCreate,
			PermissionTicketUpdate,
			PermissionTicketDelete,
		},
	},
	{
		Name: "table",
		View: PermissionTableView,
		Permissions: []Permission{
			PermissionTableView,
			PermissionTableCreate,
			PermissionTableUpdate,
			PermissionTableDelete,
			PermissionTableRegenerateCode,
		},
	},
	{
		Name: "category",
		View: PermissionCategoryView,
		Permissions: []Permission{
			PermissionCategoryView,
			PermissionCategoryCreate,
			PermissionCategoryUpdate,
			PermissionCategoryDelete,
		},
	},
	{
		Name: "tag",
		View: PermissionTagView,
		Permissions: []Permission{
			PermissionTagView,
			PermissionTagCreate,
			PermissionTagUpdate,
			PermissionTagDelete,
			PermissionTagAssign,
		},
	},
	{
		Name: "product",
		View: PermissionProductView,
		Permissions: []Permission{
			PermissionProductView,
			PermissionProductCreate,
			PermissionProductUpdate,
			PermissionProductDelete,
		},
	},
	{
		Name: "recipe",
		View: PermissionRecipeView,
		Permissions: []Permission{
			PermissionRecipeView,
		},
	},
	{
		Name: "material",
		View: PermissionMaterialView,
		Permissions: []Permission{
			PermissionMaterialView,
			PermissionMaterialCreate,
			PermissionMaterialUpdate,
			PermissionMaterialDelete,
		},
	},
	{
		Name: "supplier",
		View: PermissionSupplierView,
		Permissions: []Permission{
			PermissionSupplierView,
			PermissionSupplierCreate,
			PermissionSupplierUpdate,
			PermissionSupplierDelete,
		},
	},
	{
		Name: "stock_check",
		View: PermissionStockCheckView,
		Permissions: []Permission{
			PermissionStockCheckView,
			PermissionStockCheckCreate,
			PermissionStockCheckUpdate,
			PermissionStockCheckDelete,
		},
	},
	{
		Name: "availability",
		View: PermissionAvailabilityView,
		Permissions: []Permission{
			PermissionAvailabilityView,
			PermissionAvailabilityUpdate,
		},
	},
	{
		Name: "game",
		View: PermissionGameView,
		Permissions: []Permission{
			PermissionGameView,
			PermissionGameCreate,
			PermissionGameUpdate,
			PermissionGameDelete,
		},
	},
	{
		Name: "game_category",
		View: PermissionGameCategoryView,
		Permissions: []Permission{
			PermissionGameCategoryView,
			PermissionGameCategoryCreate,
			PermissionGameCategoryUpdate,
			PermissionGameCategoryDelete,
		},
	},
	{
		Name: "expense",
		View: PermissionExpenseView,
		Permissions: []Permission{
			PermissionExpenseView,
			PermissionExpenseCreate,
			PermissionExpenseUpdate,
			PermissionExpenseDelete,
		},
	},
	{
		Name: "wallet",
		View: PermissionWalletView,
		Permissions: []Permission{
			PermissionWalletView,
			PermissionWalletCreate,
			PermissionWalletUpdate,
			PermissionWalletDelete,
			PermissionWalletTransfer,
		},
	},
	{
		Name: "calculation",
		View: PermissionCalculationView,
		Permissions: []Permission{
			PermissionCalculationView,
			PermissionCalculationCreate,
			PermissionCalculationUpdate,
			PermissionCalculationDelete,
			PermissionCalculationComplete,
		},
	},
	{
		Name: "budget",
		View: PermissionBudgetView,
		Permissions: []Permission{
			PermissionBudgetView,
			PermissionBudgetCreate,
			PermissionBudgetUpdate,
			PermissionBudgetDelete,
		},
	},
	{
		Name: "kds_device",
		View: PermissionKdsDeviceView,
		Permissions: []Permission{
			PermissionKdsDeviceView,
			PermissionKdsDeviceManage,
		},
	},
	{
		Name: "operational_hours",
		View: PermissionOperationalHoursView,
		Permissions: []Permission{
			PermissionOperationalHoursView,
			PermissionOperationalHoursUpdate,
		},
	},
}

type Role struct {
	Id           int64
	Name         string
	IsSuperAdmin bool
	Permissions  []Permission
	CreatedAt    time.Time
}

func (role Role) Can(permission Permission) bool {
	if role.IsSuperAdmin {
		return true
	}

	for _, granted := range role.Permissions {
		if granted == permission {
			return true
		}
	}

	return false
}

func (role Role) EffectivePermissions() []Permission {
	permissions := []Permission{}
	for _, module := range PermissionModules {
		for _, permission := range module.Permissions {
			if role.Can(permission) {
				permissions = append(permissions, permission)
			}
		}
	}
	return permissions
}

func NormalizePermissions(requested []Permission) ([]Permission, *Error) {
	isRequested := map[Permission]bool{}
	for _, permission := range requested {
		isRequested[permission] = true
	}

	normalized := []Permission{}
	for _, module := range PermissionModules {
		granted := []Permission{}
		for _, permission := range module.Permissions {
			if isRequested[permission] {
				granted = append(granted, permission)
			}
			delete(isRequested, permission)
		}
		if len(granted) > 0 && granted[0] != module.View {
			normalized = append(normalized, module.View)
		}
		normalized = append(normalized, granted...)
	}

	for unknown := range isRequested {
		return nil, &Error{Type: BadRequest, Message: fmt.Sprintf("unknown permission: %s", unknown)}
	}
	return normalized, nil
}
