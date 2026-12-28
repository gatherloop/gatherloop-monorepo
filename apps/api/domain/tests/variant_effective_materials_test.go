package domain_test

import (
	"apps/api/domain"
	"testing"

	"github.com/stretchr/testify/assert"
)

var (
	espresso  = domain.Material{Id: 10, Name: "Espresso", Price: 100}
	freshMilk = domain.Material{Id: 11, Name: "Fresh Milk", Price: 20}
	syrup     = domain.Material{Id: 12, Name: "Vanilla Syrup", Price: 50}
)

func esKopiSusu(materials ...domain.ProductMaterial) domain.Product {
	return domain.Product{Id: 1, Name: "Es Kopi Susu", Materials: materials}
}

func TestVariantEffectiveMaterials(t *testing.T) {
	sharedRecipe := esKopiSusu(
		domain.ProductMaterial{MaterialId: espresso.Id, Material: espresso, Amount: 18},
		domain.ProductMaterial{MaterialId: freshMilk.Id, Material: freshMilk, Amount: 150},
	)

	tests := []struct {
		name     string
		variant  domain.Variant
		expected []domain.EffectiveMaterial
	}{
		{
			name:    "inherits every product material when the variant has none",
			variant: domain.Variant{Product: sharedRecipe},
			expected: []domain.EffectiveMaterial{
				{MaterialId: espresso.Id, Material: espresso, Amount: 18, Source: domain.EffectiveMaterialSourceProduct},
				{MaterialId: freshMilk.Id, Material: freshMilk, Amount: 150, Source: domain.EffectiveMaterialSourceProduct},
			},
		},
		{
			name: "adds a variant-only material after the inherited ones",
			variant: domain.Variant{
				Product:   sharedRecipe,
				Materials: []domain.VariantMaterial{{MaterialId: syrup.Id, Material: syrup, Amount: 20}},
			},
			expected: []domain.EffectiveMaterial{
				{MaterialId: espresso.Id, Material: espresso, Amount: 18, Source: domain.EffectiveMaterialSourceProduct},
				{MaterialId: freshMilk.Id, Material: freshMilk, Amount: 150, Source: domain.EffectiveMaterialSourceProduct},
				{MaterialId: syrup.Id, Material: syrup, Amount: 20, Source: domain.EffectiveMaterialSourceVariant},
			},
		},
		{
			name: "a variant row for a product material replaces its amount",
			variant: domain.Variant{
				Product:   sharedRecipe,
				Materials: []domain.VariantMaterial{{MaterialId: freshMilk.Id, Material: freshMilk, Amount: 220}},
			},
			expected: []domain.EffectiveMaterial{
				{MaterialId: espresso.Id, Material: espresso, Amount: 18, Source: domain.EffectiveMaterialSourceProduct},
				{MaterialId: freshMilk.Id, Material: freshMilk, Amount: 220, Source: domain.EffectiveMaterialSourceOverride},
			},
		},
		{
			name: "only variant materials when the product has none",
			variant: domain.Variant{
				Product:   esKopiSusu(),
				Materials: []domain.VariantMaterial{{MaterialId: espresso.Id, Material: espresso, Amount: 18}},
			},
			expected: []domain.EffectiveMaterial{
				{MaterialId: espresso.Id, Material: espresso, Amount: 18, Source: domain.EffectiveMaterialSourceVariant},
			},
		},
		{
			name:     "empty when neither has materials",
			variant:  domain.Variant{Product: esKopiSusu()},
			expected: []domain.EffectiveMaterial{},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			assert.Equal(t, tt.expected, tt.variant.EffectiveMaterials())
		})
	}
}

func TestVariantFoodCost_UsesEffectiveMaterials(t *testing.T) {
	variant := domain.Variant{
		Product: esKopiSusu(
			domain.ProductMaterial{MaterialId: espresso.Id, Material: espresso, Amount: 18},
			domain.ProductMaterial{MaterialId: freshMilk.Id, Material: freshMilk, Amount: 150},
		),
		Materials: []domain.VariantMaterial{
			{MaterialId: freshMilk.Id, Material: freshMilk, Amount: 200},
			{MaterialId: syrup.Id, Material: syrup, Amount: 20},
		},
	}

	assert.Equal(t, float32(18*100+200*20+20*50), variant.FoodCost())
}
