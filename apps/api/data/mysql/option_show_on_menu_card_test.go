package mysql_test

import (
	"apps/api/data/mysql"
	"apps/api/domain"
	"context"
	"strings"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

type sqlRecorder struct {
	logger.Interface
	statements []string
}

func (r *sqlRecorder) Trace(_ context.Context, _ time.Time, fc func() (string, int64), _ error) {
	sql, _ := fc()
	r.statements = append(r.statements, sql)
}

func recordedStatementsFor(t *testing.T, run func(db *gorm.DB)) []string {
	t.Helper()
	recorder := &sqlRecorder{Interface: logger.Discard}
	run(newDryRunDb(t).Session(&gorm.Session{Logger: recorder, FullSaveAssociations: true}))
	return recorder.statements
}

func optionUpsertStatement(t *testing.T, statements []string) string {
	t.Helper()
	for _, statement := range statements {
		if strings.HasPrefix(statement, "INSERT INTO `options`") {
			return statement
		}
	}
	t.Fatalf("no options upsert in %v", statements)
	return ""
}

func TestUpdateProductById_OptionShowOnMenuCardFalseIsWritten(t *testing.T) {
	payload := mysql.ToProductDB(domain.Product{
		Name: "Es Kopi Susu",
		Options: []domain.Option{
			{Id: 7, Name: "Suhu", ShowOnMenuCard: false},
		},
	})

	statements := recordedStatementsFor(t, func(db *gorm.DB) {
		db.Table("products").Where("id = ?", 1).Updates(&payload)
	})

	upsert := optionUpsertStatement(t, statements)
	assert.Contains(t, upsert, "`show_on_menu_card`")
	assert.Contains(t, upsert, "`show_on_menu_card`=VALUES(`show_on_menu_card`)")
	assert.Contains(t, upsert, "false")
}

func TestUpdateProductById_OptionShowOnMenuCardTrueIsWritten(t *testing.T) {
	payload := mysql.ToProductDB(domain.Product{
		Name: "Es Kopi Susu",
		Options: []domain.Option{
			{Id: 8, Name: "Rasa", ShowOnMenuCard: true},
		},
	})

	statements := recordedStatementsFor(t, func(db *gorm.DB) {
		db.Table("products").Where("id = ?", 1).Updates(&payload)
	})

	upsert := optionUpsertStatement(t, statements)
	assert.Contains(t, upsert, "`show_on_menu_card`=VALUES(`show_on_menu_card`)")
	assert.Contains(t, upsert, "true")
}

func TestOptionTransformerRoundTrip_ShowOnMenuCard(t *testing.T) {
	product := domain.Product{
		Options: []domain.Option{
			{Id: 1, Name: "Rasa", ShowOnMenuCard: true},
			{Id: 2, Name: "Suhu", ShowOnMenuCard: false},
		},
	}

	roundTripped := mysql.ToProductDomain(mysql.ToProductDB(product))

	assert.True(t, roundTripped.Options[0].ShowOnMenuCard)
	assert.False(t, roundTripped.Options[1].ShowOnMenuCard)
}
