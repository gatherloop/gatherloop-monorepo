import { match, P } from 'ts-pattern';
import { Role } from '../entities';
import { RoleRepository } from '../repositories';
import { Usecase } from './IUsecase';

type Context = {
  roles: Role[];
  errorMessage: string | null;
};

export type RoleListState = (
  | { type: 'idle' }
  | { type: 'loading' }
  | { type: 'loaded' }
  | { type: 'error' }
  | { type: 'revalidating' }
) &
  Context;

export type RoleListAction =
  | { type: 'FETCH' }
  | { type: 'FETCH_SUCCESS'; roles: Role[] }
  | { type: 'FETCH_ERROR'; message: string }
  | { type: 'REVALIDATE_FINISH'; roles: Role[] };

export type RoleListParams = {
  roles: Role[];
};

export class RoleListUsecase extends Usecase<
  RoleListState,
  RoleListAction,
  RoleListParams
> {
  params: RoleListParams;
  repository: RoleRepository;

  constructor(repository: RoleRepository, params: RoleListParams) {
    super();
    this.repository = repository;
    this.params = params;
  }

  getInitialState() {
    const state: RoleListState = {
      type: this.params.roles.length >= 1 ? 'loaded' : 'idle',
      errorMessage: null,
      roles: this.params.roles,
    };

    return state;
  }

  getNextState(state: RoleListState, action: RoleListAction) {
    return match([state, action])
      .returnType<RoleListState>()
      .with(
        [{ type: P.union('idle', 'error') }, { type: 'FETCH' }],
        ([state]) => ({ ...state, type: 'loading', errorMessage: null })
      )
      .with(
        [{ type: 'loading' }, { type: 'FETCH_SUCCESS' }],
        ([state, { roles }]) => ({
          ...state,
          type: 'loaded',
          roles,
        })
      )
      .with(
        [{ type: 'loading' }, { type: 'FETCH_ERROR' }],
        ([state, { message }]) => ({
          ...state,
          type: 'error',
          errorMessage: message,
        })
      )
      .with([{ type: 'loaded' }, { type: 'FETCH' }], ([state]) => ({
        ...state,
        type: 'revalidating',
      }))
      .with(
        [{ type: 'revalidating' }, { type: 'REVALIDATE_FINISH' }],
        ([state, { type: _type, ...params }]) => ({
          ...state,
          ...params,
          type: 'loaded',
        })
      )
      .otherwise(() => state);
  }

  onStateChange(
    state: RoleListState,
    dispatch: (action: RoleListAction) => void
  ) {
    match(state)
      .with({ type: 'idle' }, () => dispatch({ type: 'FETCH' }))
      .with({ type: 'loading' }, () =>
        this.repository
          .fetchRoleList()
          .then((roles) => dispatch({ type: 'FETCH_SUCCESS', roles }))
          .catch(() =>
            dispatch({
              type: 'FETCH_ERROR',
              message: 'Failed to fetch roles',
            })
          )
      )
      .with({ type: 'revalidating' }, ({ roles }) => {
        this.repository
          .fetchRoleList()
          .then((roles) => dispatch({ type: 'REVALIDATE_FINISH', roles }))
          .catch(() => dispatch({ type: 'REVALIDATE_FINISH', roles }));
      })
      .otherwise(() => undefined);
  }
}
