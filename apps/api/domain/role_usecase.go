package domain

import (
	"context"
	"fmt"
	"strings"
)

type RoleUsecase struct {
	roleRepoPort RoleRepoPort
}

func NewRoleUsecase(roleRepoPort RoleRepoPort) RoleUsecase {
	return RoleUsecase{roleRepoPort: roleRepoPort}
}

func (usecase RoleUsecase) GetRoleList(ctx context.Context) ([]Role, *Error) {
	return usecase.roleRepoPort.GetRoleList(ctx)
}

func (usecase RoleUsecase) GetRoleById(ctx context.Context, id int64) (Role, *Error) {
	return usecase.roleRepoPort.GetRoleById(ctx, id)
}

func (usecase RoleUsecase) CreateRole(ctx context.Context, role Role) (Role, *Error) {
	role, err := normalizeRole(role)
	if err != nil {
		return Role{}, err
	}

	var created Role
	err = usecase.roleRepoPort.BeginTransaction(ctx, func(ctxWithTx context.Context) *Error {
		if err := usecase.ensureNameIsAvailable(ctxWithTx, role.Name, 0); err != nil {
			return err
		}
		var err *Error
		created, err = usecase.roleRepoPort.CreateRole(ctxWithTx, role)
		return err
	})
	return created, err
}

func (usecase RoleUsecase) UpdateRoleById(ctx context.Context, role Role, id int64) (Role, *Error) {
	role, err := normalizeRole(role)
	if err != nil {
		return Role{}, err
	}

	var updated Role
	err = usecase.roleRepoPort.BeginTransaction(ctx, func(ctxWithTx context.Context) *Error {
		if err := usecase.lockCustomRole(ctxWithTx, id); err != nil {
			return err
		}
		if err := usecase.ensureNameIsAvailable(ctxWithTx, role.Name, id); err != nil {
			return err
		}
		var err *Error
		updated, err = usecase.roleRepoPort.UpdateRoleById(ctxWithTx, role, id)
		return err
	})
	return updated, err
}

func (usecase RoleUsecase) DeleteRoleById(ctx context.Context, id int64) *Error {
	return usecase.roleRepoPort.BeginTransaction(ctx, func(ctxWithTx context.Context) *Error {
		if err := usecase.lockCustomRole(ctxWithTx, id); err != nil {
			return err
		}

		userCount, err := usecase.roleRepoPort.CountActiveUsersByRoleId(ctxWithTx, id)
		if err != nil {
			return err
		}
		if userCount > 0 {
			return &Error{Type: BadRequest, Message: fmt.Sprintf("role is still assigned to %d user(s)", userCount)}
		}

		return usecase.roleRepoPort.DeleteRoleById(ctxWithTx, id)
	})
}

func (usecase RoleUsecase) lockCustomRole(ctx context.Context, id int64) *Error {
	role, err := usecase.roleRepoPort.GetRoleByIdForUpdate(ctx, id)
	if err != nil {
		return err
	}
	if role.IsSuperAdmin {
		return &Error{Type: BadRequest, Message: "the super admin role cannot be changed or deleted"}
	}
	return nil
}

func (usecase RoleUsecase) ensureNameIsAvailable(ctx context.Context, name string, ownerId int64) *Error {
	existing, err := usecase.roleRepoPort.GetRoleByName(ctx, name)
	if err != nil {
		if err.Type == NotFound {
			return nil
		}
		return err
	}
	if existing.Id != ownerId {
		return &Error{Type: BadRequest, Message: "role name already exists"}
	}
	return nil
}

func normalizeRole(role Role) (Role, *Error) {
	name := strings.TrimSpace(role.Name)
	if name == "" {
		return Role{}, &Error{Type: BadRequest, Message: "name is required"}
	}

	permissions, err := NormalizePermissions(role.Permissions)
	if err != nil {
		return Role{}, err
	}

	return Role{Name: name, Permissions: permissions}, nil
}
