package mysql

import "apps/api/domain"

func ToUserDB(domainUser domain.User) User {
	return User{
		Id:        domainUser.Id,
		Username:  domainUser.Username,
		Name:      domainUser.Name,
		Password:  domainUser.Password,
		RoleId:    domainUser.Role.Id,
		CreatedAt: domainUser.CreatedAt,
		DeletedAt: domainUser.DeletedAt,
	}
}

func ToUserDomain(dbUser User) domain.User {
	return domain.User{
		Id:        dbUser.Id,
		Username:  dbUser.Username,
		Name:      dbUser.Name,
		Password:  dbUser.Password,
		Role:      ToRoleDomain(dbUser.Role),
		CreatedAt: dbUser.CreatedAt,
		DeletedAt: dbUser.DeletedAt,
	}
}

func ToRefreshTokenDB(refreshToken domain.RefreshToken) RefreshToken {
	return RefreshToken{
		Id:        refreshToken.Id,
		UserId:    refreshToken.UserId,
		TokenHash: refreshToken.TokenHash,
		ExpiresAt: refreshToken.ExpiresAt,
		RevokedAt: refreshToken.RevokedAt,
		CreatedAt: refreshToken.CreatedAt,
	}
}

func ToRefreshTokenDomain(refreshToken RefreshToken) domain.RefreshToken {
	return domain.RefreshToken{
		Id:        refreshToken.Id,
		UserId:    refreshToken.UserId,
		TokenHash: refreshToken.TokenHash,
		ExpiresAt: refreshToken.ExpiresAt,
		RevokedAt: refreshToken.RevokedAt,
		CreatedAt: refreshToken.CreatedAt,
	}
}

func ToUserListDomain(dbUsers []User) []domain.User {
	users := []domain.User{}
	for _, dbUser := range dbUsers {
		users = append(users, ToUserDomain(dbUser))
	}
	return users
}
