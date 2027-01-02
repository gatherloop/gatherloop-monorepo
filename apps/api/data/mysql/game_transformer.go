package mysql

import "apps/api/domain"

func ToGameDB(domainGame domain.Game) Game {
	return Game{
		Id:                domainGame.Id,
		CategoryId:        domainGame.CategoryId,
		Title:             domainGame.Title,
		Description:       domainGame.Description,
		ImageUrl:          domainGame.ImageUrl,
		MinPlayers:        domainGame.MinPlayers,
		MaxPlayers:        domainGame.MaxPlayers,
		MinPlayingMinutes: domainGame.MinPlayingMinutes,
		MaxPlayingMinutes: domainGame.MaxPlayingMinutes,
		MinAge:            domainGame.MinAge,
		Complexity:        domainGame.Complexity,
		CreatedAt:         domainGame.CreatedAt,
		DeletedAt:         domainGame.DeletedAt,
	}
}

func ToGameDomain(dbGame Game) domain.Game {
	return domain.Game{
		Id:                dbGame.Id,
		CategoryId:        dbGame.CategoryId,
		Title:             dbGame.Title,
		Description:       dbGame.Description,
		ImageUrl:          dbGame.ImageUrl,
		MinPlayers:        dbGame.MinPlayers,
		MaxPlayers:        dbGame.MaxPlayers,
		MinPlayingMinutes: dbGame.MinPlayingMinutes,
		MaxPlayingMinutes: dbGame.MaxPlayingMinutes,
		MinAge:            dbGame.MinAge,
		Complexity:        dbGame.Complexity,
		CreatedAt:         dbGame.CreatedAt,
		DeletedAt:         dbGame.DeletedAt,
		Category:          ToGameCategoryDomain(dbGame.Category),
	}
}

func ToGameListDomain(dbGames []Game) []domain.Game {
	var domainGames []domain.Game
	for _, dbGame := range dbGames {
		domainGames = append(domainGames, ToGameDomain(dbGame))
	}
	return domainGames
}
