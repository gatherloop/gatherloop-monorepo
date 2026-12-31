import { match, P } from 'ts-pattern';
import { getRejectionMessage, Role, UserCreateForm } from '../entities';
import { RoleRepository, UserRepository } from '../repositories';
import { Usecase } from './IUsecase';

type Context = {
  errorMessage: string | null;
  values: UserCreateForm;
  roles: Role[];
};

export type UserCreateState = (
  | { type: 'idle' }
  | { type: 'loading' }
  | { type: 'loaded' }
  | { type: 'error' }
  | { type: 'submitting' }
  | { type: 'submitSuccess' }
  | { type: 'submitError' }
) &
  Context;

export type UserCreateAction =
  | { type: 'FETCH' }
  | { type: 'FETCH_SUCCESS'; roles: Role[] }
  | { type: 'FETCH_ERROR'; errorMessage: string }
  | { type: 'SUBMIT'; values: UserCreateForm }
  | { type: 'SUBMIT_SUCCESS' }
  | { type: 'SUBMIT_ERROR'; errorMessage: string };

export type UserCreateParams = {
  roles: Role[];
};

export class UserCreateUsecase extends Usecase<
  UserCreateState,
  UserCreateAction,
  UserCreateParams
> {
  params: UserCreateParams;
  userRepository: UserRepository;
  roleRepository: RoleRepository;

  constructor(
    userRepository: UserRepository,
    roleRepository: RoleRepository,
    params: UserCreateParams
  ) {
    super();
    this.userRepository = userRepository;
    this.roleRepository = roleRepository;
    this.params = params;
  }

  getInitialState(): UserCreateState {
    const { roles } = this.params;
    return {
      type: roles.length > 0 ? 'loaded' : 'idle',
      errorMessage: null,
      values: { name: '', username: '', roleId: 0, password: '' },
      roles,
    };
  }

  getNextState(
    state: UserCreateState,
    action: UserCreateAction
  ): UserCreateState {
    return match([state, action])
      .returnType<UserCreateState>()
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
        ([state, { errorMessage }]) => ({
          ...state,
          type: 'error',
          errorMessage,
        })
      )
      .with(
        [{ type: P.union('loaded', 'submitError') }, { type: 'SUBMIT' }],
        ([state, { values }]) => ({
          ...state,
          type: 'submitting',
          errorMessage: null,
          values,
        })
      )
      .with(
        [{ type: 'submitting' }, { type: 'SUBMIT_SUCCESS' }],
        ([state]) => ({ ...state, type: 'submitSuccess' })
      )
      .with(
        [{ type: 'submitting' }, { type: 'SUBMIT_ERROR' }],
        ([state, { errorMessage }]) => ({
          ...state,
          type: 'submitError',
          errorMessage,
        })
      )
      .otherwise(() => state);
  }

  onStateChange(
    state: UserCreateState,
    dispatch: (action: UserCreateAction) => void
  ): void {
    match(state)
      .with({ type: 'idle' }, () => dispatch({ type: 'FETCH' }))
      .with({ type: 'loading' }, () => {
        this.roleRepository
          .fetchRoleList()
          .then((roles) => dispatch({ type: 'FETCH_SUCCESS', roles }))
          .catch(() =>
            dispatch({
              type: 'FETCH_ERROR',
              errorMessage: 'Failed to fetch roles',
            })
          );
      })
      .with({ type: 'submitting' }, ({ values }) => {
        this.userRepository
          .createUser(values)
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
