import { match, P } from 'ts-pattern';
import { OperationalStatus } from '../entities';
import { OperationalStatusRepository } from '../repositories';
import { Usecase } from './IUsecase';

export const OPERATIONAL_STATUS_REFRESH_MS = 60_000;

type Context = {
  status: OperationalStatus | null;
};

export type OperationalStatusState = (
  | { type: 'idle' }
  | { type: 'loading' }
  | { type: 'loaded' }
  | { type: 'error' }
) &
  Context;

export type OperationalStatusAction =
  | { type: 'FETCH' }
  | { type: 'FETCH_SUCCESS'; status: OperationalStatus }
  | { type: 'FETCH_ERROR' };

export type OperationalStatusParams = {
  status: OperationalStatus | null;
};

export class OperationalStatusUsecase extends Usecase<
  OperationalStatusState,
  OperationalStatusAction,
  OperationalStatusParams
> {
  params: OperationalStatusParams;
  private repository: OperationalStatusRepository;
  private refreshTimerId: ReturnType<typeof setTimeout> | null = null;

  constructor(
    repository: OperationalStatusRepository,
    params: OperationalStatusParams
  ) {
    super();
    this.repository = repository;
    this.params = params;
  }

  getInitialState(): OperationalStatusState {
    return {
      type: this.params.status ? 'loaded' : 'idle',
      status: this.params.status,
    };
  }

  getNextState(
    state: OperationalStatusState,
    action: OperationalStatusAction
  ): OperationalStatusState {
    return match([state, action])
      .returnType<OperationalStatusState>()
      .with(
        [{ type: P.union('idle', 'loaded', 'error') }, { type: 'FETCH' }],
        ([state]) => ({ ...state, type: 'loading' })
      )
      .with(
        [{ type: 'loading' }, { type: 'FETCH_SUCCESS' }],
        ([_state, { status }]) => ({ type: 'loaded', status })
      )
      .with([{ type: 'loading' }, { type: 'FETCH_ERROR' }], () => ({
        type: 'error',
        status: null,
      }))
      .otherwise(() => state);
  }

  onStateChange(
    state: OperationalStatusState,
    dispatch: (action: OperationalStatusAction) => void
  ): void {
    match(state)
      .with({ type: 'idle' }, () => dispatch({ type: 'FETCH' }))
      .with({ type: 'loading' }, () => {
        this.repository
          .fetchOperationalStatus()
          .then((status) => dispatch({ type: 'FETCH_SUCCESS', status }))
          .catch(() => dispatch({ type: 'FETCH_ERROR' }));
      })
      .with({ type: P.union('loaded', 'error') }, () =>
        this.scheduleRefresh(dispatch)
      )
      .exhaustive();
  }

  private scheduleRefresh(
    dispatch: (action: OperationalStatusAction) => void
  ): void {
    if (this.refreshTimerId !== null) clearTimeout(this.refreshTimerId);
    this.refreshTimerId = setTimeout(
      () => dispatch({ type: 'FETCH' }),
      OPERATIONAL_STATUS_REFRESH_MS
    );
  }
}
