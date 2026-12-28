package mysql

import "apps/api/domain"

func ToProductDB(domainProduct domain.Product) Product {
	return Product{
		Id:                   domainProduct.Id,
		CategoryId:           domainProduct.CategoryId,
		Name:                 domainProduct.Name,
		Description:          domainProduct.Description,
		Recipe:               domainProduct.Recipe,
		ImageUrl:             domainProduct.ImageUrl,
		SaleType:             string(domainProduct.SaleType),
		Status:               string(domainProduct.Status),
		DeletedAt:            domainProduct.DeletedAt,
		CreatedAt:            domainProduct.CreatedAt,
		Category:             ToCategoryDB(domainProduct.Category),
		Options:              ToOptionListDB(domainProduct.Options),
		IsAvailable:          domainProduct.IsAvailable,
		AvailabilityTracking: string(domainProduct.AvailabilityTracking),
		AvailableQuantity:    domainProduct.AvailableQuantity,
		Materials:            ToProductMaterialListDB(domainProduct.Materials),
	}
}

func ToProductDomain(dbProduct Product) domain.Product {
	product := domain.Product{
		Id:                   dbProduct.Id,
		CategoryId:           dbProduct.CategoryId,
		Name:                 dbProduct.Name,
		Description:          dbProduct.Description,
		Recipe:               dbProduct.Recipe,
		ImageUrl:             dbProduct.ImageUrl,
		SaleType:             domain.SaleType(dbProduct.SaleType),
		Status:               domain.ProductStatus(dbProduct.Status),
		DeletedAt:            dbProduct.DeletedAt,
		CreatedAt:            dbProduct.CreatedAt,
		Category:             ToCategoryDomain(dbProduct.Category),
		Options:              ToOptionListDomain(dbProduct.Options),
		IsAvailable:          dbProduct.IsAvailable,
		AvailabilityTracking: domain.AvailabilityTracking(dbProduct.AvailabilityTracking),
		AvailableQuantity:    dbProduct.AvailableQuantity,
		Materials:            ToProductMaterialListDomain(dbProduct.Materials),
	}

	for _, variant := range ToVariantsListDomain(dbProduct.Variants) {
		variant.Product = product
		product.Variants = append(product.Variants, variant)
	}

	return product
}

func ToProductListDomain(dbProducts []Product) []domain.Product {
	var domainProducts []domain.Product
	for _, dbProduct := range dbProducts {
		domainProducts = append(domainProducts, ToProductDomain(dbProduct))
	}
	return domainProducts
}

func ToOptionDomain(dbOption Option) domain.Option {
	var domainOptionValues []domain.OptionValue
	for _, dbOptionValue := range dbOption.Values {
		domainOptionValues = append(domainOptionValues, ToOptionValueDomain(dbOptionValue))
	}
	return domain.Option{
		Id:             dbOption.Id,
		Name:           dbOption.Name,
		Values:         domainOptionValues,
		ShowOnMenuCard: dbOption.ShowOnMenuCard,
	}
}

func ToOptionValueDomain(dbOptionValue OptionValue) domain.OptionValue {
	return domain.OptionValue{
		Id:       dbOptionValue.Id,
		Name:     dbOptionValue.Name,
		OptionId: dbOptionValue.OptionId,
	}
}

func ToOptionListDomain(dbOptions []Option) []domain.Option {
	var domainOptions []domain.Option
	for _, dbOption := range dbOptions {
		domainOptions = append(domainOptions, ToOptionDomain(dbOption))
	}
	return domainOptions
}

func ToOptionDB(domainOption domain.Option) Option {
	var dbOptionValues []OptionValue
	for _, domainOptionValue := range domainOption.Values {
		dbOptionValues = append(dbOptionValues, ToOptionValueDB(domainOptionValue))
	}
	return Option{
		Id:             domainOption.Id,
		ProductId:      domainOption.ProductId,
		Name:           domainOption.Name,
		Values:         dbOptionValues,
		ShowOnMenuCard: domainOption.ShowOnMenuCard,
	}
}

func ToOptionValueDB(domainOptionValue domain.OptionValue) OptionValue {
	return OptionValue{
		Id:   domainOptionValue.Id,
		Name: domainOptionValue.Name,
	}
}

func ToOptionListDB(domainOptions []domain.Option) []Option {
	var dbOptions []Option
	for _, domainOption := range domainOptions {
		dbOptions = append(dbOptions, ToOptionDB(domainOption))
	}
	return dbOptions
}

func ToProductMaterialDomain(dbProductMaterial ProductMaterial) domain.ProductMaterial {
	return domain.ProductMaterial{
		Id:         dbProductMaterial.Id,
		ProductId:  dbProductMaterial.ProductId,
		MaterialId: dbProductMaterial.MaterialId,
		Material:   ToMaterialDomain(dbProductMaterial.Material),
		Amount:     dbProductMaterial.Amount,
		DeletedAt:  dbProductMaterial.DeletedAt,
		CreatedAt:  dbProductMaterial.CreatedAt,
	}
}

func ToProductMaterialDB(domainProductMaterial domain.ProductMaterial) ProductMaterial {
	return ProductMaterial{
		Id:         domainProductMaterial.Id,
		ProductId:  domainProductMaterial.ProductId,
		MaterialId: domainProductMaterial.MaterialId,
		Amount:     domainProductMaterial.Amount,
		DeletedAt:  domainProductMaterial.DeletedAt,
		CreatedAt:  domainProductMaterial.CreatedAt,
	}
}

func ToProductMaterialListDomain(dbProductMaterials []ProductMaterial) []domain.ProductMaterial {
	var domainProductMaterials []domain.ProductMaterial
	for _, dbProductMaterial := range dbProductMaterials {
		domainProductMaterials = append(domainProductMaterials, ToProductMaterialDomain(dbProductMaterial))
	}
	return domainProductMaterials
}

func ToProductMaterialListDB(domainProductMaterials []domain.ProductMaterial) []ProductMaterial {
	if domainProductMaterials == nil {
		return nil
	}
	dbProductMaterials := []ProductMaterial{}
	for _, domainProductMaterial := range domainProductMaterials {
		dbProductMaterials = append(dbProductMaterials, ToProductMaterialDB(domainProductMaterial))
	}
	return dbProductMaterials
}
