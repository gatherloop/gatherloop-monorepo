package mysql_test

import (
	"apps/api/data/mysql"
	"apps/api/domain"
	"context"
	"strings"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

func variantListStatement(t *testing.T, query string, saleType *domain.SaleType) string {
	t.Helper()
	recorder := &sqlRecorder{Interface: logger.Discard}
	repo := mysql.NewVariantRepoPort(newDryRunDb(t).Session(&gorm.Session{Logger: recorder}))

	repo.GetVariantList(context.Background(), query, domain.CreatedAt, domain.Descending, 0, 10, nil, nil, saleType)

	require.NotEmpty(t, recorder.statements)
	return recorder.statements[0]
}

func variantListTotalStatement(t *testing.T, query string, saleType *domain.SaleType) string {
	t.Helper()
	recorder := &sqlRecorder{Interface: logger.Discard}
	repo := mysql.NewVariantRepoPort(newDryRunDb(t).Session(&gorm.Session{Logger: recorder}))

	repo.GetVariantListTotal(context.Background(), query, saleType)

	require.Len(t, recorder.statements, 1)
	return recorder.statements[0]
}

func saleTypePtr(saleType domain.SaleType) *domain.SaleType {
	return &saleType
}

const liveProductJoin = "JOIN products ON products.id = variants.product_id AND products.deleted_at IS NULL"

func TestGetVariantList_QueryMatchesVariantOrProductName(t *testing.T) {
	sql := variantListStatement(t, "kopi susu", nil)

	assert.Contains(t, sql, liveProductJoin)
	assert.Contains(t, sql, "(variants.name LIKE '%kopi susu%' OR products.name LIKE '%kopi susu%')")
	assert.Contains(t, sql, "ORDER BY variants.created_at desc")
}

func TestGetVariantList_ExcludesVariantsOfDeletedProductsWithoutFilters(t *testing.T) {
	sql := variantListStatement(t, "", nil)

	assert.Contains(t, sql, liveProductJoin)
	assert.False(t, strings.Contains(sql, "LIKE"), "unexpected name filter: %s", sql)
	assert.False(t, strings.Contains(sql, "products.sale_type"), "unexpected sale type filter: %s", sql)
	assert.Contains(t, sql, "ORDER BY variants.created_at desc")
}

func TestGetVariantList_SortsByProductThenVariantName(t *testing.T) {
	recorder := &sqlRecorder{Interface: logger.Discard}
	repo := mysql.NewVariantRepoPort(newDryRunDb(t).Session(&gorm.Session{Logger: recorder}))

	repo.GetVariantList(context.Background(), "", domain.Name, domain.Ascending, 0, 10, nil, nil, nil)

	require.NotEmpty(t, recorder.statements)
	assert.Contains(t, recorder.statements[0], liveProductJoin)
	assert.Contains(t, recorder.statements[0], "ORDER BY products.name asc, variants.name asc")
}

func TestGetVariantList_FiltersByProductSaleType(t *testing.T) {
	sql := variantListStatement(t, "", saleTypePtr(domain.SaleTypePurchase))

	assert.Contains(t, sql, liveProductJoin)
	assert.Contains(t, sql, "products.sale_type = 'purchase'")
}

func TestGetVariantListTotal_CountsTheSameMatches(t *testing.T) {
	sql := variantListTotalStatement(t, "kopi susu", saleTypePtr(domain.SaleTypePurchase))

	assert.Contains(t, sql, liveProductJoin)
	assert.Contains(t, sql, "(variants.name LIKE '%kopi susu%' OR products.name LIKE '%kopi susu%')")
	assert.Contains(t, sql, "products.sale_type = 'purchase'")
	assert.Contains(t, sql, "`variants`.`deleted_at` IS NULL")
}
