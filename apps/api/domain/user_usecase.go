package domain

import (
	"context"
	"strings"
	"time"
)

type UserUsecase struct {
	userRepoPort UserRepoPort
	roleRepoPort RoleRepoPort
}

func NewUserUsecase(userRepoPort UserRepoPort, roleRepoPort RoleRepoPort) UserUsecase {
	return UserUsecase{userRepoPort: userRepoPort, roleRepoPort: roleRepoPort}
}

func (usecase UserUsecase) GetUserList(ctx context.Context) ([]User, *Error) {
	return usecase.userRepoPort.GetUserList(ctx)
}

func (usecase UserUsecase) GetUserById(ctx context.Context, id int64) (User, *Error) {
	return usecase.userRepoPort.GetUserById(ctx, id)
}

func (usecase UserUsecase) CreateUser(ctx context.Context, request UserRequest, password string) (User, *Error) {
	request, err := normalizeUserRequest(request)
	if err != nil {
		return User{}, err
	}

	passwordHash, err := HashPassword(password)
	if err != nil {
		return User{}, err
	}

	var created User
	err = usecase.userRepoPort.BeginTransaction(ctx, func(ctxWithTx context.Context) *Error {
		role, err := usecase.getAssignableRole(ctxWithTx, request.RoleId)
		if err != nil {
			return err
		}
		if err := usecase.ensureUsernameIsAvailable(ctxWithTx, request.Username, 0); err != nil {
			return err
		}

		id, err := usecase.userRepoPort.CreateUser(ctxWithTx, User{
			Username: request.Username,
			Name:     request.Name,
			Password: passwordHash,
			Role:     role,
		})
		if err != nil {
			return err
		}

		created, err = usecase.userRepoPort.GetUserById(ctxWithTx, id)
		return err
	})
	return created, err
}

func (usecase UserUsecase) UpdateUserById(ctx context.Context, request UserRequest, id int64) (User, *Error) {
	request, err := normalizeUserRequest(request)
	if err != nil {
		return User{}, err
	}

	var updated User
	err = usecase.userRepoPort.BeginTransaction(ctx, func(ctxWithTx context.Context) *Error {
		user, err := usecase.userRepoPort.GetUserById(ctxWithTx, id)
		if err != nil {
			return err
		}
		role, err := usecase.getAssignableRole(ctxWithTx, request.RoleId)
		if err != nil {
			return err
		}
		if user.Role.IsSuperAdmin && !role.IsSuperAdmin {
			if err := usecase.ensureAnotherSuperAdmin(ctxWithTx, id); err != nil {
				return err
			}
		}
		if err := usecase.ensureUsernameIsAvailable(ctxWithTx, request.Username, id); err != nil {
			return err
		}

		if err := usecase.userRepoPort.UpdateUserById(ctxWithTx, User{Username: request.Username, Name: request.Name}, id); err != nil {
			return err
		}
		if err := usecase.userRepoPort.UpdateUserRoleById(ctxWithTx, role.Id, id); err != nil {
			return err
		}

		updated, err = usecase.userRepoPort.GetUserById(ctxWithTx, id)
		return err
	})
	return updated, err
}

func (usecase UserUsecase) ResetUserPasswordById(ctx context.Context, password string, id int64) *Error {
	passwordHash, err := HashPassword(password)
	if err != nil {
		return err
	}

	return usecase.userRepoPort.BeginTransaction(ctx, func(ctxWithTx context.Context) *Error {
		if _, err := usecase.userRepoPort.GetUserById(ctxWithTx, id); err != nil {
			return err
		}
		if err := usecase.userRepoPort.UpdateUserPasswordById(ctxWithTx, passwordHash, id); err != nil {
			return err
		}
		return usecase.userRepoPort.RevokeRefreshTokensByUserId(ctxWithTx, id, time.Now())
	})
}

func (usecase UserUsecase) DeactivateUserById(ctx context.Context, id int64) *Error {
	return usecase.userRepoPort.BeginTransaction(ctx, func(ctxWithTx context.Context) *Error {
		user, err := usecase.userRepoPort.GetUserById(ctxWithTx, id)
		if err != nil {
			return err
		}
		if user.Role.IsSuperAdmin {
			if err := usecase.ensureAnotherSuperAdmin(ctxWithTx, id); err != nil {
				return err
			}
		}

		now := time.Now()
		if err := usecase.userRepoPort.DeactivateUserById(ctxWithTx, id, now); err != nil {
			return err
		}
		return usecase.userRepoPort.RevokeRefreshTokensByUserId(ctxWithTx, id, now)
	})
}

func (usecase UserUsecase) ensureAnotherSuperAdmin(ctx context.Context, userId int64) *Error {
	superAdminIds, err := usecase.userRepoPort.GetActiveSuperAdminIdsForUpdate(ctx)
	if err != nil {
		return err
	}
	for _, superAdminId := range superAdminIds {
		if superAdminId != userId {
			return nil
		}
	}
	return &Error{Type: BadRequest, Message: "the last super admin cannot be demoted or deactivated"}
}

func (usecase UserUsecase) getAssignableRole(ctx context.Context, roleId int64) (Role, *Error) {
	role, err := usecase.roleRepoPort.GetRoleById(ctx, roleId)
	if err != nil && err.Type == NotFound {
		return Role{}, &Error{Type: BadRequest, Message: "role not found"}
	}
	return role, err
}

func (usecase UserUsecase) ensureUsernameIsAvailable(ctx context.Context, username string, ownerId int64) *Error {
	existing, err := usecase.userRepoPort.GetUserByUsername(ctx, username)
	if err != nil {
		if err.Type == NotFound {
			return nil
		}
		return err
	}
	if existing.Id != ownerId {
		return &Error{Type: BadRequest, Message: "username already taken"}
	}
	return nil
}

func normalizeUserRequest(request UserRequest) (UserRequest, *Error) {
	request.Username = strings.TrimSpace(request.Username)
	request.Name = strings.TrimSpace(request.Name)
	if request.Username == "" || request.Name == "" {
		return UserRequest{}, &Error{Type: BadRequest, Message: "username and name are required"}
	}
	return request, nil
}
