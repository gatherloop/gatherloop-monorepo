import { match, P } from 'ts-pattern';
import { User } from '../entities';
import { UserRepository } from '../repositories';
import { Usecase } from './IUsecase';

type Context = {
  users: User[];
  errorMessage: string | null;
};

export type UserListState = (
  | { type: 'idle' }
  | { type: 'loading' }
  | { type: 'loaded' }
  | { type: 'error' }
  | { type: 'revalidating' }
) &
  Context;

export type UserListAction =
  | { type: 'FETCH' }
  | { type: 'FETCH_SUCCESS'; users: User[] }
  | { type: 'FETCH_ERROR'; message: string }
  | { type: 'REVALIDATE_FINISH'; users: User[] };

export type UserListParams = {
  users: User[];
};

export class UserListUsecase extends Usecase<
  UserListState,
  UserListAction,
  UserListParams
> {
  params: UserListParams;
  repository: UserRepository;

  constructor(repository: UserRepository, params: UserListParams) {
    super();
    this.repository = repository;
    this.params = params;
  }

  getInitialState() {
    const state: UserListState = {
      type: this.params.users.length >= 1 ? 'loaded' : 'idle',
      errorMessage: null,
      users: this.params.users,
    };

    return state;
  }

  getNextState(state: UserListState, action: UserListAction) {
    return match([state, action])
      .returnType<UserListState>()
      .with(
        [{ type: P.union('idle', 'error') }, { type: 'FETCH' }],
        ([state]) => ({ ...state, type: 'loading', errorMessage: null })
      )
      .with(
        [{ type: 'loading' }, { type: 'FETCH_SUCCESS' }],
        ([state, { users }]) => ({
          ...state,
          type: 'loaded',
          users,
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
    state: UserListState,
    dispatch: (action: UserListAction) => void
  ) {
    match(state)
      .with({ type: 'idle' }, () => dispatch({ type: 'FETCH' }))
      .with({ type: 'loading' }, () =>
        this.repository
          .fetchUserList()
          .then((users) => dispatch({ type: 'FETCH_SUCCESS', users }))
          .catch(() =>
            dispatch({
              type: 'FETCH_ERROR',
              message: 'Failed to fetch users',
            })
          )
      )
      .with({ type: 'revalidating' }, ({ users }) => {
        this.repository
          .fetchUserList()
          .then((users) => dispatch({ type: 'REVALIDATE_FINISH', users }))
          .catch(() => dispatch({ type: 'REVALIDATE_FINISH', users }));
      })
      .otherwise(() => undefined);
  }
}
