import { match } from 'ts-pattern';
import { getRejectionMessage, RoleForm } from '../entities';
import { RoleRepository } from '../repositories';
import { Usecase } from './IUsecase';

type Context = {
  errorMessage: string | null;
  values: RoleForm;
};

export type RoleCreateState = (
  | { type: 'loaded' }
  | { type: 'submitting' }
  | { type: 'submitSuccess' }
  | { type: 'submitError' }
) &
  Context;

export type RoleCreateAction =
  | { type: 'SUBMIT'; values: RoleForm }
  | { type: 'SUBMIT_SUCCESS' }
  | { type: 'SUBMIT_ERROR'; errorMessage: string }
  | { type: 'SUBMIT_CANCEL' };

export class RoleCreateUsecase extends Usecase<
  RoleCreateState,
  RoleCreateAction
> {
  params: undefined;
  repository: RoleRepository;

  constructor(repository: RoleRepository) {
    super();
    this.repository = repository;
  }

  getInitialState(): RoleCreateState {
    return {
      type: 'loaded',
      errorMessage: null,
      values: {
        name: '',
        permissions: [],
      },
    };
  }

  getNextState(
    state: RoleCreateState,
    action: RoleCreateAction
  ): RoleCreateState {
    return match([state, action])
      .returnType<RoleCreateState>()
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
    state: RoleCreateState,
    dispatch: (action: RoleCreateAction) => void
  ): void {
    match(state)
      .with({ type: 'submitting' }, ({ values }) => {
        this.repository
          .createRole(values)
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
