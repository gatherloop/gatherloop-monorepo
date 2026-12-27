package mysql_test

import (
	"apps/api/data/mysql"
	"apps/api/domain"
	"context"
	"strings"
	"testing"

	"github.com/stretchr/testify/assert"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

func productUpdateStatements(t *testing.T, product domain.Product) []string {
	t.Helper()
	recorder := &sqlRecorder{Interface: logger.Discard}
	repo := mysql.NewProductRepoPort(newDryRunDb(t).Session(&gorm.Session{Logger: recorder}))
	repo.UpdateProductById(context.Background(), product, 1)
	return recorder.statements
}

func indexOfStatement(statements []string, prefix string) int {
	for i, statement := range statements {
		if strings.HasPrefix(statement, prefix) {
			return i
		}
	}
	return -1
}

func TestUpdateProductById_MaterialsOmittedLeavesProductMaterialsUntouched(t *testing.T) {
	statements := productUpdateStatements(t, domain.Product{Name: "Es Kopi Susu"})

	for _, statement := range statements {
		if strings.Contains(statement, "`product_materials`") || strings.Contains(statement, "product_materials ") {
			assert.False(t, strings.HasPrefix(statement, "DELETE") || strings.HasPrefix(statement, "INSERT"),
				"unexpected write to product_materials: %s", statement)
		}
	}
}

func TestUpdateProductById_EmptyMaterialsDeletesAllProductMaterials(t *testing.T) {
	statements := productUpdateStatements(t, domain.Product{Name: "Es Kopi Susu", Materials: []domain.ProductMaterial{}})

	deleteIndex := indexOfStatement(statements, "DELETE FROM `product_materials`")
	if assert.GreaterOrEqual(t, deleteIndex, 0, "no delete in %v", statements) {
		assert.Contains(t, statements[deleteIndex], "product_id = 1")
		assert.NotContains(t, statements[deleteIndex], "NOT IN")
	}
}

func TestUpdateProductById_DeletesRemovedMaterialsBeforeUpsert(t *testing.T) {
	statements := productUpdateStatements(t, domain.Product{
		Name: "Es Kopi Susu",
		Materials: []domain.ProductMaterial{
			{Id: 3, MaterialId: 10, Amount: 18},
			{MaterialId: 11, Amount: 150},
		},
	})

	deleteIndex := indexOfStatement(statements, "DELETE FROM `product_materials`")
	upsertIndex := indexOfStatement(statements, "INSERT INTO `product_materials`")
	if assert.GreaterOrEqual(t, deleteIndex, 0, "no delete in %v", statements) &&
		assert.GreaterOrEqual(t, upsertIndex, 0, "no upsert in %v", statements) {
		assert.Less(t, deleteIndex, upsertIndex)
		assert.Contains(t, statements[deleteIndex], "id NOT IN (3)")
		assert.Contains(t, statements[upsertIndex], "`amount`=VALUES(`amount`)")
	}
}

func TestProductMaterialTransformerRoundTrip(t *testing.T) {
	assert.Nil(t, mysql.ToProductDB(domain.Product{}).Materials)
	assert.NotNil(t, mysql.ToProductDB(domain.Product{Materials: []domain.ProductMaterial{}}).Materials)

	product := domain.Product{
		Materials: []domain.ProductMaterial{{Id: 3, ProductId: 1, MaterialId: 10, Amount: 18}},
	}

	roundTripped := mysql.ToProductDomain(mysql.ToProductDB(product))

	assert.Equal(t, int64(3), roundTripped.Materials[0].Id)
	assert.Equal(t, int64(10), roundTripped.Materials[0].MaterialId)
	assert.Equal(t, float32(18), roundTripped.Materials[0].Amount)
}
