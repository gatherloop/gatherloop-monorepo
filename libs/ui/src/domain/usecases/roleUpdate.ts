import { match } from 'ts-pattern';
import { getRejectionMessage, Role, RoleForm } from '../entities';
import { RoleRepository } from '../repositories';
import { Usecase } from './IUsecase';

type Context = {
  errorMessage: string | null;
  values: RoleForm;
  isLocked: boolean;
};

export type RoleUpdateState = (
  | { type: 'idle' }
  | { type: 'loading' }
  | { type: 'loaded' }
  | { type: 'error' }
  | { type: 'submitting' }
  | { type: 'submitSuccess' }
  | { type: 'submitError' }
) &
  Context;

export type RoleUpdateAction =
  | { type: 'FETCH' }
  | { type: 'FETCH_SUCCESS'; values: RoleForm; isLocked: boolean }
  | { type: 'FETCH_ERROR'; errorMessage: string }
  | { type: 'SUBMIT'; values: RoleForm }
  | { type: 'SUBMIT_SUCCESS' }
  | { type: 'SUBMIT_ERROR'; errorMessage: string }
  | { type: 'SUBMIT_CANCEL' };

export type RoleUpdateParams = {
  roleId: number;
  role: Role | null;
};

export class RoleUpdateUsecase extends Usecase<
  RoleUpdateState,
  RoleUpdateAction,
  RoleUpdateParams
> {
  params: RoleUpdateParams;
  repository: RoleRepository;

  constructor(repository: RoleRepository, params: RoleUpdateParams) {
    super();
    this.repository = repository;
    this.params = params;
  }

  getInitialState(): RoleUpdateState {
    return {
      type: this.params.role !== null ? 'loaded' : 'idle',
      errorMessage: null,
      values: {
        name: this.params.role?.name ?? '',
        permissions: this.params.role?.permissions ?? [],
      },
      isLocked: this.params.role?.isSuperAdmin ?? false,
    };
  }

  getNextState(
    state: RoleUpdateState,
    action: RoleUpdateAction
  ): RoleUpdateState {
    return match([state, action])
      .returnType<RoleUpdateState>()
      .with([{ type: 'idle' }, { type: 'FETCH' }], ([state]) => ({
        ...state,
        type: 'loading',
      }))
      .with(
        [{ type: 'loading' }, { type: 'FETCH_ERROR' }],
        ([state, { errorMessage }]) => ({
          ...state,
          type: 'error',
          errorMessage,
        })
      )
      .with([{ type: 'error' }, { type: 'FETCH' }], ([state]) => ({
        ...state,
        type: 'loading',
      }))
      .with(
        [{ type: 'loading' }, { type: 'FETCH_SUCCESS' }],
        ([state, { values, isLocked }]) => ({
          ...state,
          type: 'loaded',
          values,
          isLocked,
        })
      )
      .with(
        [{ type: 'loaded', isLocked: false }, { type: 'SUBMIT' }],
        ([state, { values }]) => ({
          ...state,
          values,
          type: 'submitting',
        })
      )
      .with(
        [{ type: 'submitError' }, { type: 'SUBMIT' }],
        ([state, { values }]) => ({
          ...state,
          values,
          type: 'submitting',
        })
      )
      .with(
        [{ type: 'submitting' }, { type: 'SUBMIT_SUCCESS' }],
        ([state]) => ({
          ...state,
          type: 'submitSuccess',
        })
      )
      .with(
        [{ type: 'submitting' }, { type: 'SUBMIT_ERROR' }],
        ([state, { errorMessage }]) => ({
          ...state,
          type: 'submitError',
          errorMessage,
        })
      )
      .with(
        [{ type: 'submitError' }, { type: 'SUBMIT_CANCEL' }],
        ([state]) => ({
          ...state,
          type: 'loaded',
        })
      )
      .otherwise(() => state);
  }

  onStateChange(
    state: RoleUpdateState,
    dispatch: (action: RoleUpdateAction) => void
  ): void {
    match(state)
      .with({ type: 'idle' }, () => {
        dispatch({ type: 'FETCH' });
      })
      .with({ type: 'loading' }, () => {
        this.repository
          .fetchRoleById(this.params.roleId)
          .then((role) =>
            dispatch({
              type: 'FETCH_SUCCESS',
              values: {
                name: role.name,
                permissions: role.permissions,
              },
              isLocked: role.isSuperAdmin,
            })
          )
          .catch(() =>
            dispatch({
              type: 'FETCH_ERROR',
              errorMessage: 'Failed to fetch role',
            })
          );
      })
      .with({ type: 'submitting' }, ({ values }) => {
        this.repository
          .updateRole(values, this.params.roleId)
          .then(() => dispatch({ type: 'SUBMIT_SUCCESS' }))
          .catch((error) =>
            dispatch({
              type: 'SUBMIT_ERROR',
              errorMessage: getRejectionMessage(
                error,
                'Failed to submit. Please try again.'
              ),
            })
          );
      })
      .otherwise(() => undefined);
  }
}
