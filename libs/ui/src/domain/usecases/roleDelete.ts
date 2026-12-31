import { match } from 'ts-pattern';
import { getRejectionMessage } from '../entities';
import { RoleRepository } from '../repositories';
import { Usecase } from './IUsecase';

type Context = {
  roleId: number | null;
  errorMessage: string | null;
};

export type RoleDeleteState = (
  | { type: 'hidden' }
  | { type: 'shown' }
  | { type: 'deleting' }
  | { type: 'deletingSuccess' }
  | { type: 'deletingError' }
) &
  Context;

export type RoleDeleteAction =
  | { type: 'SHOW_CONFIRMATION'; roleId: number }
  | { type: 'HIDE_CONFIRMATION' }
  | { type: 'DELETE' }
  | { type: 'DELETE_SUCCESS' }
  | { type: 'DELETE_ERROR'; errorMessage: string }
  | { type: 'DELETE_CANCEL' };

export class RoleDeleteUsecase extends Usecase<
  RoleDeleteState,
  RoleDeleteAction
> {
  params: undefined;
  repository: RoleRepository;

  constructor(repository: RoleRepository) {
    super();
    this.repository = repository;
  }

  getInitialState(): RoleDeleteState {
    return {
      type: 'hidden',
      roleId: null,
      errorMessage: null,
    };
  }
  getNextState(
    state: RoleDeleteState,
    action: RoleDeleteAction
  ): RoleDeleteState {
    return match([state, action])
      .returnType<RoleDeleteState>()
      .with(
        [{ type: 'hidden' }, { type: 'SHOW_CONFIRMATION' }],
        ([state, { roleId }]) => ({ ...state, type: 'shown', roleId })
      )
      .with([{ type: 'shown' }, { type: 'HIDE_CONFIRMATION' }], ([state]) => ({
        ...state,
        type: 'hidden',
        roleId: null,
      }))
      .with([{ type: 'shown' }, { type: 'DELETE' }], ([state]) => ({
        ...state,
        type: 'deleting',
        errorMessage: null,
      }))
      .with(
        [{ type: 'deleting' }, { type: 'DELETE_ERROR' }],
        ([state, { errorMessage }]) => ({
          ...state,
          type: 'deletingError',
          errorMessage,
        })
      )
      .with(
        [{ type: 'deletingError' }, { type: 'DELETE_CANCEL' }],
        ([state]) => ({
          ...state,
          type: 'shown',
        })
      )
      .with([{ type: 'deleting' }, { type: 'DELETE_SUCCESS' }], ([state]) => ({
        ...state,
        type: 'deletingSuccess',
      }))
      .with(
        [{ type: 'deletingSuccess' }, { type: 'HIDE_CONFIRMATION' }],
        ([state]) => ({
          ...state,
          type: 'hidden',
          roleId: null,
        })
      )
      .otherwise(() => state);
  }
  onStateChange(
    state: RoleDeleteState,
    dispatch: (action: RoleDeleteAction) => void
  ): void {
    match(state)
      .with({ type: 'deleting' }, ({ roleId }) => {
        this.repository
          .deleteRoleById(roleId ?? NaN)
          .then(() => dispatch({ type: 'DELETE_SUCCESS' }))
          .catch((error) =>
            dispatch({
              type: 'DELETE_ERROR',
              errorMessage: getRejectionMessage(error, 'Delete Role Error'),
            })
          );
      })
      .with({ type: 'deletingSuccess' }, () => {
        dispatch({ type: 'HIDE_CONFIRMATION' });
      })
      .with({ type: 'deletingError' }, () => {
        dispatch({ type: 'DELETE_CANCEL' });
      })
      .otherwise(() => undefined);
  }
}
