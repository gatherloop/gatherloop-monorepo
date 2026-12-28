package mysql_test

import (
	"apps/api/data/mysql"
	"context"
	"strings"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

func TestGetMaterialsWeeklyUsage_CountsInheritedProductMaterials(t *testing.T) {
	recorder := &sqlRecorder{Interface: logger.Discard}
	repo := mysql.NewMaterialRepoPort(newDryRunDb(t).Session(&gorm.Session{Logger: recorder}))

	repo.GetMaterialsWeeklyUsage(context.Background(), []int64{10, 11})

	require.Len(t, recorder.statements, 1)
	sql := recorder.statements[0]
	assert.Contains(t, sql, "FROM `variant_materials` WHERE variant_materials.material_id IN (10,11) UNION ALL SELECT variants.id AS variant_id")
	assert.Contains(t, sql, "JOIN variants ON variants.product_id = product_materials.product_id")
	assert.Contains(t, sql, "product_materials.material_id IN (10,11)")
	assert.Contains(t, sql, "NOT EXISTS (SELECT 1 FROM variant_materials AS overrides WHERE overrides.variant_id = variants.id AND overrides.material_id = product_materials.material_id)")
	assert.Contains(t, sql, "SUM(effective_materials.amount * transaction_items.amount)")
	assert.Contains(t, sql, "JOIN transaction_items ON effective_materials.variant_id = transaction_items.variant_id")
	assert.False(t, strings.Contains(sql, "JOIN variant_materials ON"), "usage must not join variant_materials directly: %s", sql)
}
