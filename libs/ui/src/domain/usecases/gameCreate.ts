import { match, P } from 'ts-pattern';
import { getRejectionMessage, GameCategory, GameForm } from '../entities';
import { GameCategoryRepository, GameRepository } from '../repositories';
import { Usecase } from './IUsecase';

type Context = {
  errorMessage: string | null;
  values: GameForm;
  gameCategories: GameCategory[];
};

export type GameCreateState = (
  | { type: 'idle' }
  | { type: 'loading' }
  | { type: 'loaded' }
  | { type: 'error' }
  | { type: 'submitting' }
  | { type: 'submitSuccess' }
  | { type: 'submitError' }
) &
  Context;

export type GameCreateAction =
  | { type: 'FETCH' }
  | { type: 'FETCH_SUCCESS'; gameCategories: GameCategory[] }
  | { type: 'FETCH_ERROR'; errorMessage: string }
  | { type: 'SUBMIT'; values: GameForm }
  | { type: 'SUBMIT_SUCCESS' }
  | { type: 'SUBMIT_ERROR'; errorMessage: string };

export type GameCreateParams = {
  gameCategories: GameCategory[];
};

export class GameCreateUsecase extends Usecase<
  GameCreateState,
  GameCreateAction,
  GameCreateParams
> {
  params: GameCreateParams;
  gameRepository: GameRepository;
  gameCategoryRepository: GameCategoryRepository;

  constructor(
    gameRepository: GameRepository,
    gameCategoryRepository: GameCategoryRepository,
    params: GameCreateParams
  ) {
    super();
    this.gameRepository = gameRepository;
    this.gameCategoryRepository = gameCategoryRepository;
    this.params = params;
  }

  getInitialState(): GameCreateState {
    const { gameCategories } = this.params;
    return {
      type: gameCategories.length > 0 ? 'loaded' : 'idle',
      errorMessage: null,
      values: {
        title: '',
        description: '',
        imageUrl: '',
        categoryId: 0,
        minPlayers: 0,
        maxPlayers: 0,
        minPlayingMinutes: 0,
        maxPlayingMinutes: 0,
        minAge: 0,
        complexity: 0,
      },
      gameCategories,
    };
  }

  getNextState(
    state: GameCreateState,
    action: GameCreateAction
  ): GameCreateState {
    return match([state, action])
      .returnType<GameCreateState>()
      .with(
        [{ type: P.union('idle', 'error') }, { type: 'FETCH' }],
        ([state]) => ({ ...state, type: 'loading', errorMessage: null })
      )
      .with(
        [{ type: 'loading' }, { type: 'FETCH_SUCCESS' }],
        ([state, { gameCategories }]) => ({
          ...state,
          type: 'loaded',
          gameCategories,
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
    state: GameCreateState,
    dispatch: (action: GameCreateAction) => void
  ): void {
    match(state)
      .with({ type: 'idle' }, () => dispatch({ type: 'FETCH' }))
      .with({ type: 'loading' }, () => {
        this.gameCategoryRepository
          .fetchGameCategoryList()
          .then((gameCategories) =>
            dispatch({ type: 'FETCH_SUCCESS', gameCategories })
          )
          .catch(() =>
            dispatch({
              type: 'FETCH_ERROR',
              errorMessage: 'Failed to fetch game categories',
            })
          );
      })
      .with({ type: 'submitting' }, ({ values }) => {
        this.gameRepository
          .createGame(values)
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
