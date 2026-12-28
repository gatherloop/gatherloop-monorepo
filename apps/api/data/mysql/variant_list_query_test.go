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

func variantListStatement(t *testing.T, query string) string {
	t.Helper()
	recorder := &sqlRecorder{Interface: logger.Discard}
	repo := mysql.NewVariantRepoPort(newDryRunDb(t).Session(&gorm.Session{Logger: recorder}))

	repo.GetVariantList(context.Background(), query, domain.CreatedAt, domain.Descending, 0, 10, nil, nil)

	require.NotEmpty(t, recorder.statements)
	return recorder.statements[0]
}

func variantListTotalStatement(t *testing.T, query string) string {
	t.Helper()
	recorder := &sqlRecorder{Interface: logger.Discard}
	repo := mysql.NewVariantRepoPort(newDryRunDb(t).Session(&gorm.Session{Logger: recorder}))

	repo.GetVariantListTotal(context.Background(), query)

	require.Len(t, recorder.statements, 1)
	return recorder.statements[0]
}

func TestGetVariantList_QueryMatchesVariantOrProductName(t *testing.T) {
	sql := variantListStatement(t, "kopi susu")

	assert.Contains(t, sql, "JOIN products ON products.id = variants.product_id")
	assert.Contains(t, sql, "(variants.name LIKE '%kopi susu%' OR products.name LIKE '%kopi susu%')")
	assert.Contains(t, sql, "ORDER BY variants.created_at desc")
}

func TestGetVariantList_WithoutQueryDoesNotJoinProducts(t *testing.T) {
	sql := variantListStatement(t, "")

	assert.False(t, strings.Contains(sql, "JOIN products"), "unexpected products join: %s", sql)
	assert.Contains(t, sql, "ORDER BY variants.created_at desc")
}

func TestGetVariantListTotal_CountsTheSameMatches(t *testing.T) {
	sql := variantListTotalStatement(t, "kopi susu")

	assert.Contains(t, sql, "JOIN products ON products.id = variants.product_id")
	assert.Contains(t, sql, "(variants.name LIKE '%kopi susu%' OR products.name LIKE '%kopi susu%')")
	assert.Contains(t, sql, "`variants`.`deleted_at` IS NULL")
}
