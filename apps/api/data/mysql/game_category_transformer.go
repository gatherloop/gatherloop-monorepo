package mysql

import "apps/api/domain"

func ToGameCategoryDB(domainGameCategory domain.GameCategory) GameCategory {
	return GameCategory{
		Id:        domainGameCategory.Id,
		Name:      domainGameCategory.Name,
		CreatedAt: domainGameCategory.CreatedAt,
		DeletedAt: domainGameCategory.DeletedAt,
	}
}

func ToGameCategoryDomain(dbGameCategory GameCategory) domain.GameCategory {
	return domain.GameCategory{
		Id:        dbGameCategory.Id,
		Name:      dbGameCategory.Name,
		GameCount: dbGameCategory.GameCount,
		CreatedAt: dbGameCategory.CreatedAt,
		DeletedAt: dbGameCategory.DeletedAt,
	}
}

func ToGameCategoryListDomain(dbGameCategories []GameCategory) []domain.GameCategory {
	var domainGameCategories []domain.GameCategory
	for _, dbGameCategory := range dbGameCategories {
		domainGameCategories = append(domainGameCategories, ToGameCategoryDomain(dbGameCategory))
	}
	return domainGameCategories
}
