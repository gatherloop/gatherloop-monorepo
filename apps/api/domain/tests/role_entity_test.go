package domain_test

import (
	"apps/api/domain"
	"testing"

	"github.com/stretchr/testify/assert"
)

func TestRole_Can(t *testing.T) {
	cashier := domain.Role{Permissions: []domain.Permission{domain.PermissionProductView}}

	assert.True(t, cashier.Can(domain.PermissionProductView))
	assert.False(t, cashier.Can(domain.PermissionProductCreate))
	assert.False(t, domain.Role{}.Can(domain.PermissionProductView))
	assert.True(t, domain.Role{IsSuperAdmin: true}.Can(domain.PermissionProductCreate))
}

func TestRole_EffectivePermissions(t *testing.T) {
	catalogueSize := 0
	for _, module := range domain.PermissionModules {
		catalogueSize += len(module.Permissions)
	}

	assert.Len(t, domain.Role{IsSuperAdmin: true}.EffectivePermissions(), catalogueSize)
	assert.Empty(t, domain.Role{}.EffectivePermissions())
	assert.Equal(t,
		[]domain.Permission{domain.PermissionProductView},
		domain.Role{Permissions: []domain.Permission{"retired.view", domain.PermissionProductView}}.EffectivePermissions(),
	)
}

func TestPermissionModules_EveryModuleOwnsItsView(t *testing.T) {
	for _, module := range domain.PermissionModules {
		assert.Contains(t, module.Permissions, module.View, module.Name)
		for _, permission := range module.Permissions {
			assert.Contains(t, string(permission), module.Name+".")
		}
	}
}
