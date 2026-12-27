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

func TestToProduct_MaterialsOmittedStaysNil(t *testing.T) {
	product := restapi.ToProduct(apiContract.ProductRequest{})

	assert.Nil(t, product.Materials)
}

func TestToProduct_MaterialsEmptyIsNotNil(t *testing.T) {
	product := restapi.ToProduct(apiContract.ProductRequest{Materials: []apiContract.ProductMaterialRequest{}})

	assert.NotNil(t, product.Materials)
	assert.Empty(t, product.Materials)
}

func TestToProduct_MaterialsMapIdMaterialAndAmount(t *testing.T) {
	existingId := int64(3)

	product := restapi.ToProduct(apiContract.ProductRequest{
		Materials: []apiContract.ProductMaterialRequest{
			{Id: &existingId, MaterialId: 10, Amount: 18},
			{MaterialId: 11, Amount: 150},
		},
	})

	assert.Equal(t, []domain.ProductMaterial{
		{Id: 3, MaterialId: 10, Amount: 18},
		{Id: 0, MaterialId: 11, Amount: 150},
	}, product.Materials)
}

func TestToApiProduct_MaterialsDefaultToEmptyArray(t *testing.T) {
	apiProduct := restapi.ToApiProduct(domain.Product{})

	assert.NotNil(t, apiProduct.Materials)
	assert.Empty(t, apiProduct.Materials)
}

func TestToApiProduct_Materials(t *testing.T) {
	apiProduct := restapi.ToApiProduct(domain.Product{
		Id: 1,
		Materials: []domain.ProductMaterial{
			{Id: 3, ProductId: 1, MaterialId: 10, Material: domain.Material{Id: 10, Name: "Espresso", Unit: "ml"}, Amount: 18},
		},
	})

	assert.Len(t, apiProduct.Materials, 1)
	assert.Equal(t, int64(3), apiProduct.Materials[0].Id)
	assert.Equal(t, int64(1), apiProduct.Materials[0].ProductId)
	assert.Equal(t, int64(10), apiProduct.Materials[0].MaterialId)
	assert.Equal(t, "Espresso", apiProduct.Materials[0].Material.Name)
	assert.Equal(t, float32(18), apiProduct.Materials[0].Amount)
}

func TestToPublicApiProduct_HidesMaterials(t *testing.T) {
	apiProduct := restapi.ToPublicApiProduct(domain.Product{
		Materials: []domain.ProductMaterial{{Id: 3, MaterialId: 10, Amount: 18}},
	})

	assert.NotNil(t, apiProduct.Materials)
	assert.Empty(t, apiProduct.Materials)
}

func TestToPublicApiVariant_HidesProductMaterials(t *testing.T) {
	apiVariant := restapi.ToPublicApiVariant(domain.Variant{
		Product: domain.Product{
			Materials: []domain.ProductMaterial{{Id: 3, MaterialId: 10, Amount: 18}},
		},
	})

	assert.NotNil(t, apiVariant.Product.Materials)
	assert.Empty(t, apiVariant.Product.Materials)
}

func TestToApiVariant_EffectiveMaterials(t *testing.T) {
	apiVariant := restapi.ToApiVariant(domain.Variant{
		Product: domain.Product{
			Materials: []domain.ProductMaterial{
				{MaterialId: 10, Material: domain.Material{Id: 10, Name: "Espresso", Unit: "ml"}, Amount: 18},
				{MaterialId: 11, Material: domain.Material{Id: 11, Name: "Fresh Milk", Unit: "ml"}, Amount: 150},
			},
		},
		Materials: []domain.VariantMaterial{
			{Id: 5, MaterialId: 11, Material: domain.Material{Id: 11, Name: "Fresh Milk", Unit: "ml"}, Amount: 220},
			{Id: 6, MaterialId: 12, Material: domain.Material{Id: 12, Name: "Vanilla Syrup", Unit: "ml"}, Amount: 20},
		},
	})

	assert.Len(t, apiVariant.Materials, 2)
	assert.Equal(t, []apiContract.EffectiveMaterial{
		{MaterialId: 10, Material: restapi.ToApiMaterial(domain.Material{Id: 10, Name: "Espresso", Unit: "ml"}), Amount: 18, Source: "product"},
		{MaterialId: 11, Material: restapi.ToApiMaterial(domain.Material{Id: 11, Name: "Fresh Milk", Unit: "ml"}), Amount: 220, Source: "override"},
		{MaterialId: 12, Material: restapi.ToApiMaterial(domain.Material{Id: 12, Name: "Vanilla Syrup", Unit: "ml"}), Amount: 20, Source: "variant"},
	}, apiVariant.EffectiveMaterials)
}

func TestToApiVariant_EffectiveMaterialsDefaultToEmptyArray(t *testing.T) {
	apiVariant := restapi.ToApiVariant(domain.Variant{})

	assert.NotNil(t, apiVariant.EffectiveMaterials)
	assert.Empty(t, apiVariant.EffectiveMaterials)
}

func TestToPublicApiVariant_HidesEffectiveMaterials(t *testing.T) {
	apiVariant := restapi.ToPublicApiVariant(domain.Variant{
		Product: domain.Product{
			Materials: []domain.ProductMaterial{{MaterialId: 10, Amount: 18}},
		},
	})

	assert.NotNil(t, apiVariant.EffectiveMaterials)
	assert.Empty(t, apiVariant.EffectiveMaterials)
}
