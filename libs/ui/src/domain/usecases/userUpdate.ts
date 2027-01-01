import { match, P } from 'ts-pattern';
import { getRejectionMessage, Role, User, UserForm } from '../entities';
import { RoleRepository, UserRepository } from '../repositories';
import { Usecase } from './IUsecase';

type Context = {
  errorMessage: string | null;
  values: UserForm;
  roles: Role[];
};

export type UserUpdateState = (
  | { type: 'idle' }
  | { type: 'loading' }
  | { type: 'loaded' }
  | { type: 'error' }
  | { type: 'submitting' }
  | { type: 'submitSuccess' }
  | { type: 'submitError' }
) &
  Context;

export type UserUpdateAction =
  | { type: 'FETCH' }
  | { type: 'FETCH_SUCCESS'; values: UserForm; roles: Role[] }
  | { type: 'FETCH_ERROR'; errorMessage: string }
  | { type: 'SUBMIT'; values: UserForm }
  | { type: 'SUBMIT_SUCCESS' }
  | { type: 'SUBMIT_ERROR'; errorMessage: string };

export type UserUpdateParams = {
  userId: number;
  user: User | null;
  roles: Role[];
};

const toUserForm = (user: User | null): UserForm => ({
  name: user?.name ?? '',
  username: user?.username ?? '',
  roleId: user?.role.id ?? 0,
});

export class UserUpdateUsecase extends Usecase<
  UserUpdateState,
  UserUpdateAction,
  UserUpdateParams
> {
  params: UserUpdateParams;
  userRepository: UserRepository;
  roleRepository: RoleRepository;

  constructor(
    userRepository: UserRepository,
    roleRepository: RoleRepository,
    params: UserUpdateParams
  ) {
    super();
    this.userRepository = userRepository;
    this.roleRepository = roleRepository;
    this.params = params;
  }

  getInitialState(): UserUpdateState {
    const { user, roles } = this.params;
    return {
      type: user !== null && roles.length > 0 ? 'loaded' : 'idle',
      errorMessage: null,
      values: toUserForm(user),
      roles,
    };
  }

  getNextState(
    state: UserUpdateState,
    action: UserUpdateAction
  ): UserUpdateState {
    return match([state, action])
      .returnType<UserUpdateState>()
      .with(
        [{ type: P.union('idle', 'error') }, { type: 'FETCH' }],
        ([state]) => ({ ...state, type: 'loading', errorMessage: null })
      )
      .with(
        [{ type: 'loading' }, { type: 'FETCH_SUCCESS' }],
        ([state, { values, roles }]) => ({
          ...state,
          type: 'loaded',
          values,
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
    state: UserUpdateState,
    dispatch: (action: UserUpdateAction) => void
  ): void {
    match(state)
      .with({ type: 'idle' }, () => dispatch({ type: 'FETCH' }))
      .with({ type: 'loading' }, () => {
        Promise.all([
          this.userRepository.fetchUserById(this.params.userId),
          this.roleRepository.fetchRoleList(),
        ])
          .then(([user, roles]) =>
            dispatch({ type: 'FETCH_SUCCESS', values: toUserForm(user), roles })
          )
          .catch(() =>
            dispatch({
              type: 'FETCH_ERROR',
              errorMessage: 'Failed to fetch user',
            })
          );
      })
      .with({ type: 'submitting' }, ({ values }) => {
        this.userRepository
          .updateUser(values, this.params.userId)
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
