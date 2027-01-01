import { match, P } from 'ts-pattern';
import {
  OperationalHours,
  OperationalHoursForm,
  toOperationalHoursForm,
} from '../entities';
import { OperationalHoursRepository } from '../repositories';
import { Usecase } from './IUsecase';

type Context = {
  errorMessage: string | null;
  operationalHours: OperationalHours | null;
  values: OperationalHoursForm;
  savedCount: number;
};

export type OperationalHoursUpdateState = (
  | { type: 'idle' }
  | { type: 'loading' }
  | { type: 'loaded' }
  | { type: 'error' }
  | { type: 'submitting' }
  | { type: 'submitSuccess' }
  | { type: 'submitError' }
) &
  Context;

export type OperationalHoursUpdateAction =
  | { type: 'FETCH' }
  | { type: 'FETCH_SUCCESS'; operationalHours: OperationalHours }
  | { type: 'FETCH_ERROR'; errorMessage: string }
  | { type: 'SUBMIT'; values: OperationalHoursForm }
  | { type: 'SUBMIT_SUCCESS'; operationalHours: OperationalHours }
  | { type: 'SUBMIT_ERROR'; errorMessage: string }
  | { type: 'SUBMIT_RESET' };

export type OperationalHoursUpdateParams = {
  operationalHours: OperationalHours | null;
};

export class OperationalHoursUpdateUsecase extends Usecase<
  OperationalHoursUpdateState,
  OperationalHoursUpdateAction,
  OperationalHoursUpdateParams
> {
  params: OperationalHoursUpdateParams;
  repository: OperationalHoursRepository;

  constructor(
    repository: OperationalHoursRepository,
    params: OperationalHoursUpdateParams
  ) {
    super();
    this.repository = repository;
    this.params = params;
  }

  getInitialState(): OperationalHoursUpdateState {
    return {
      type: this.params.operationalHours !== null ? 'loaded' : 'idle',
      errorMessage: null,
      operationalHours: this.params.operationalHours,
      values: toOperationalHoursForm(this.params.operationalHours),
      savedCount: 0,
    };
  }

  getNextState(
    state: OperationalHoursUpdateState,
    action: OperationalHoursUpdateAction
  ): OperationalHoursUpdateState {
    return match([state, action])
      .returnType<OperationalHoursUpdateState>()
      .with(
        [{ type: P.union('idle', 'error') }, { type: 'FETCH' }],
        ([state]) => ({ ...state, type: 'loading', errorMessage: null })
      )
      .with(
        [{ type: 'loading' }, { type: 'FETCH_SUCCESS' }],
        ([state, { operationalHours }]) => ({
          ...state,
          type: 'loaded',
          operationalHours,
          values: toOperationalHoursForm(operationalHours),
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
          values,
          errorMessage: null,
        })
      )
      .with(
        [{ type: 'submitting' }, { type: 'SUBMIT_SUCCESS' }],
        ([state, { operationalHours }]) => ({
          ...state,
          type: 'submitSuccess',
          operationalHours,
          values: toOperationalHoursForm(operationalHours),
          savedCount: state.savedCount + 1,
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
        [{ type: 'submitSuccess' }, { type: 'SUBMIT_RESET' }],
        ([state]) => ({ ...state, type: 'loaded' })
      )
      .otherwise(() => state);
  }

  onStateChange(
    state: OperationalHoursUpdateState,
    dispatch: (action: OperationalHoursUpdateAction) => void
  ): void {
    match(state)
      .with({ type: 'idle' }, () => dispatch({ type: 'FETCH' }))
      .with({ type: 'loading' }, () => {
        this.repository
          .fetchOperationalHours()
          .then((operationalHours) =>
            dispatch({ type: 'FETCH_SUCCESS', operationalHours })
          )
          .catch(() =>
            dispatch({
              type: 'FETCH_ERROR',
              errorMessage: 'Failed to fetch operational hours',
            })
          );
      })
      .with({ type: 'submitting' }, ({ values }) => {
        this.repository
          .updateOperationalHours(values)
          .then((operationalHours) =>
            dispatch({ type: 'SUBMIT_SUCCESS', operationalHours })
          )
          .catch(() =>
            dispatch({ type: 'SUBMIT_ERROR', errorMessage: 'Submit failed' })
          );
      })
      .with({ type: 'submitSuccess' }, () => dispatch({ type: 'SUBMIT_RESET' }))
      .otherwise(() => undefined);
  }
}
