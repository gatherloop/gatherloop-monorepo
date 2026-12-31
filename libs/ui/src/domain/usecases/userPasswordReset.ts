import { match } from 'ts-pattern';
import { getRejectionMessage, UserPasswordForm } from '../entities';
import { UserRepository } from '../repositories';
import { Usecase } from './IUsecase';

type Context = {
  errorMessage: string | null;
  values: UserPasswordForm;
};

export type UserPasswordResetState = (
  | { type: 'loaded' }
  | { type: 'submitting' }
  | { type: 'submitSuccess' }
  | { type: 'submitError' }
) &
  Context;

export type UserPasswordResetAction =
  | { type: 'SUBMIT'; values: UserPasswordForm }
  | { type: 'SUBMIT_SUCCESS' }
  | { type: 'SUBMIT_ERROR'; errorMessage: string }
  | { type: 'SUBMIT_CANCEL' };

export type UserPasswordResetParams = {
  userId: number;
};

export class UserPasswordResetUsecase extends Usecase<
  UserPasswordResetState,
  UserPasswordResetAction,
  UserPasswordResetParams
> {
  params: UserPasswordResetParams;
  repository: UserRepository;

  constructor(repository: UserRepository, params: UserPasswordResetParams) {
    super();
    this.repository = repository;
    this.params = params;
  }

  getInitialState(): UserPasswordResetState {
    return {
      type: 'loaded',
      errorMessage: null,
      values: {
        password: '',
      },
    };
  }

  getNextState(
    state: UserPasswordResetState,
    action: UserPasswordResetAction
  ): UserPasswordResetState {
    return match([state, action])
      .returnType<UserPasswordResetState>()
      .with(
        [{ type: 'loaded' }, { type: 'SUBMIT' }],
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
    state: UserPasswordResetState,
    dispatch: (action: UserPasswordResetAction) => void
  ): void {
    match(state)
      .with({ type: 'submitting' }, ({ values }) => {
        this.repository
          .resetUserPassword(values, this.params.userId)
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
