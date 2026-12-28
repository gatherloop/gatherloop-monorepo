import { match, P } from 'ts-pattern';
import { Variant } from '../entities';
import { VariantRepository } from '../repositories';
import { Usecase } from './IUsecase';

type Context = {
  errorMessage: string | null;
  variant: Variant | null;
};

export type RecipeDetailState = (
  | { type: 'idle' }
  | { type: 'loading' }
  | { type: 'loaded' }
  | { type: 'error' }
) &
  Context;

export type RecipeDetailAction =
  | { type: 'FETCH' }
  | { type: 'FETCH_SUCCESS'; variant: Variant }
  | { type: 'FETCH_ERROR'; errorMessage: string };

export type RecipeDetailParams = {
  variantId: number;
  variant: Variant | null;
};

export class RecipeDetailUsecase extends Usecase<
  RecipeDetailState,
  RecipeDetailAction,
  RecipeDetailParams
> {
  params: RecipeDetailParams;
  repository: VariantRepository;

  constructor(repository: VariantRepository, params: RecipeDetailParams) {
    super();
    this.repository = repository;
    this.params = params;
  }

  getInitialState(): RecipeDetailState {
    return {
      type: this.params.variant !== null ? 'loaded' : 'idle',
      errorMessage: null,
      variant: this.params.variant,
    };
  }

  getNextState(
    state: RecipeDetailState,
    action: RecipeDetailAction
  ): RecipeDetailState {
    return match([state, action])
      .returnType<RecipeDetailState>()
      .with(
        [{ type: P.union('idle', 'error', 'loaded') }, { type: 'FETCH' }],
        ([state]) => ({ ...state, type: 'loading', errorMessage: null })
      )
      .with(
        [{ type: 'loading' }, { type: 'FETCH_SUCCESS' }],
        ([state, { variant }]) => ({ ...state, type: 'loaded', variant })
      )
      .with(
        [{ type: 'loading' }, { type: 'FETCH_ERROR' }],
        ([state, { errorMessage }]) => ({
          ...state,
          type: 'error',
          errorMessage,
        })
      )
      .otherwise(() => state);
  }

  onStateChange(
    state: RecipeDetailState,
    dispatch: (action: RecipeDetailAction) => void
  ): void {
    match(state)
      .with({ type: 'idle' }, () => {
        dispatch({ type: 'FETCH' });
      })
      .with({ type: 'loading' }, () => {
        this.repository
          .fetchVariantById(this.params.variantId)
          .then((variant) => dispatch({ type: 'FETCH_SUCCESS', variant }))
          .catch(() =>
            dispatch({
              type: 'FETCH_ERROR',
              errorMessage: 'Failed to fetch recipe',
            })
          );
      })
      .otherwise(() => {
        // noop
      });
  }
}
