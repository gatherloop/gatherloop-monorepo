package restapi_test

import (
	"apps/api/domain"
	"apps/api/presentation/restapi"
	apiContract "libs/api-contract"
	"testing"

	"github.com/stretchr/testify/assert"
)

func TestToProduct_OptionShowOnMenuCard(t *testing.T) {
	shown := true
	hidden := false

	product := restapi.ToProduct(apiContract.ProductRequest{
		Options: []apiContract.OptionRequest{
			{Name: "Rasa", ShowOnMenuCard: &shown},
			{Name: "Suhu", ShowOnMenuCard: &hidden},
			{Name: "Ukuran"},
		},
	})

	assert.True(t, product.Options[0].ShowOnMenuCard)
	assert.False(t, product.Options[1].ShowOnMenuCard)
	assert.False(t, product.Options[2].ShowOnMenuCard)
}

func TestToApiProduct_OptionShowOnMenuCard(t *testing.T) {
	apiProduct := restapi.ToApiProduct(domain.Product{
		Options: []domain.Option{
			{Id: 1, Name: "Rasa", ShowOnMenuCard: true},
			{Id: 2, Name: "Suhu", ShowOnMenuCard: false},
		},
	})

	assert.True(t, apiProduct.Options[0].ShowOnMenuCard)
	assert.False(t, apiProduct.Options[1].ShowOnMenuCard)
}

func TestToPublicApiProduct_KeepsOptionShowOnMenuCard(t *testing.T) {
	apiProduct := restapi.ToPublicApiProduct(domain.Product{
		Options: []domain.Option{{Id: 1, Name: "Rasa", ShowOnMenuCard: true}},
	})

	assert.True(t, apiProduct.Options[0].ShowOnMenuCard)
}
