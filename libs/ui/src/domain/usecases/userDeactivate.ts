import { match } from 'ts-pattern';
import { getRejectionMessage } from '../entities';
import { UserRepository } from '../repositories';
import { Usecase } from './IUsecase';

type Context = {
  userId: number | null;
  errorMessage: string | null;
};

export type UserDeactivateState = (
  | { type: 'hidden' }
  | { type: 'shown' }
  | { type: 'deactivating' }
  | { type: 'deactivatingSuccess' }
  | { type: 'deactivatingError' }
) &
  Context;

export type UserDeactivateAction =
  | { type: 'SHOW_CONFIRMATION'; userId: number }
  | { type: 'HIDE_CONFIRMATION' }
  | { type: 'DEACTIVATE' }
  | { type: 'DEACTIVATE_SUCCESS' }
  | { type: 'DEACTIVATE_ERROR'; errorMessage: string }
  | { type: 'DEACTIVATE_CANCEL' };

export class UserDeactivateUsecase extends Usecase<
  UserDeactivateState,
  UserDeactivateAction
> {
  params: undefined;
  repository: UserRepository;

  constructor(repository: UserRepository) {
    super();
    this.repository = repository;
  }

  getInitialState(): UserDeactivateState {
    return {
      type: 'hidden',
      userId: null,
      errorMessage: null,
    };
  }
  getNextState(
    state: UserDeactivateState,
    action: UserDeactivateAction
  ): UserDeactivateState {
    return match([state, action])
      .returnType<UserDeactivateState>()
      .with(
        [{ type: 'hidden' }, { type: 'SHOW_CONFIRMATION' }],
        ([state, { userId }]) => ({ ...state, type: 'shown', userId })
      )
      .with([{ type: 'shown' }, { type: 'HIDE_CONFIRMATION' }], ([state]) => ({
        ...state,
        type: 'hidden',
        userId: null,
      }))
      .with([{ type: 'shown' }, { type: 'DEACTIVATE' }], ([state]) => ({
        ...state,
        type: 'deactivating',
        errorMessage: null,
      }))
      .with(
        [{ type: 'deactivating' }, { type: 'DEACTIVATE_ERROR' }],
        ([state, { errorMessage }]) => ({
          ...state,
          type: 'deactivatingError',
          errorMessage,
        })
      )
      .with(
        [{ type: 'deactivatingError' }, { type: 'DEACTIVATE_CANCEL' }],
        ([state]) => ({
          ...state,
          type: 'shown',
        })
      )
      .with(
        [{ type: 'deactivating' }, { type: 'DEACTIVATE_SUCCESS' }],
        ([state]) => ({
          ...state,
          type: 'deactivatingSuccess',
        })
      )
      .with(
        [{ type: 'deactivatingSuccess' }, { type: 'HIDE_CONFIRMATION' }],
        ([state]) => ({
          ...state,
          type: 'hidden',
          userId: null,
        })
      )
      .otherwise(() => state);
  }
  onStateChange(
    state: UserDeactivateState,
    dispatch: (action: UserDeactivateAction) => void
  ): void {
    match(state)
      .with({ type: 'deactivating' }, ({ userId }) => {
        this.repository
          .deactivateUserById(userId ?? NaN)
          .then(() => dispatch({ type: 'DEACTIVATE_SUCCESS' }))
          .catch((error) =>
            dispatch({
              type: 'DEACTIVATE_ERROR',
              errorMessage: getRejectionMessage(error, 'Deactivate User Error'),
            })
          );
      })
      .with({ type: 'deactivatingSuccess' }, () => {
        dispatch({ type: 'HIDE_CONFIRMATION' });
      })
      .with({ type: 'deactivatingError' }, () => {
        dispatch({ type: 'DEACTIVATE_CANCEL' });
      })
      .otherwise(() => undefined);
  }
}
