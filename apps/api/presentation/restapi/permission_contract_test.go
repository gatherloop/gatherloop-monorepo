package restapi_test

import (
	"apps/api/domain"
	"apps/api/presentation/restapi"
	apiContract "libs/api-contract"
	"testing"

	"github.com/stretchr/testify/assert"
)

func TestPermissionContract_MatchesDomainCatalogue(t *testing.T) {
	catalogue := restapi.ToApiPermissions(domain.Role{IsSuperAdmin: true}.EffectivePermissions())

	assert.ElementsMatch(t, apiContract.AllowedPermissionEnumValues, catalogue)
}

func TestToApiProfile_IncludesRoleAccess(t *testing.T) {
	profile := restapi.ToApiProfile(domain.User{
		Id:   1,
		Role: domain.Role{Id: 2, Name: "Cashier", Permissions: []domain.Permission{domain.PermissionTransactionView}},
	})

	assert.Equal(t, apiContract.ProfileRole{Id: 2, Name: "Cashier", IsSuperAdmin: false}, profile.Role)
	assert.Equal(t, []apiContract.Permission{"transaction.view"}, profile.Permissions)
}
