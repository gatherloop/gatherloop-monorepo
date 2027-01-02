import { match, P } from 'ts-pattern';
import { getRejectionMessage, GameCategory, Game, GameForm } from '../entities';
import { GameCategoryRepository, GameRepository } from '../repositories';
import { Usecase } from './IUsecase';

type Context = {
  errorMessage: string | null;
  values: GameForm;
  gameCategories: GameCategory[];
};

export type GameUpdateState = (
  | { type: 'idle' }
  | { type: 'loading' }
  | { type: 'loaded' }
  | { type: 'error' }
  | { type: 'submitting' }
  | { type: 'submitSuccess' }
  | { type: 'submitError' }
) &
  Context;

export type GameUpdateAction =
  | { type: 'FETCH' }
  | { type: 'FETCH_SUCCESS'; values: GameForm; gameCategories: GameCategory[] }
  | { type: 'FETCH_ERROR'; errorMessage: string }
  | { type: 'SUBMIT'; values: GameForm }
  | { type: 'SUBMIT_SUCCESS' }
  | { type: 'SUBMIT_ERROR'; errorMessage: string };

export type GameUpdateParams = {
  gameId: number;
  game: Game | null;
  gameCategories: GameCategory[];
};

const toGameForm = (game: Game | null): GameForm => ({
  title: game?.title ?? '',
  description: game?.description ?? '',
  imageUrl: game?.imageUrl ?? '',
  categoryId: game?.category.id ?? 0,
  minPlayers: game?.minPlayers ?? 0,
  maxPlayers: game?.maxPlayers ?? 0,
  minPlayingMinutes: game?.minPlayingMinutes ?? 0,
  maxPlayingMinutes: game?.maxPlayingMinutes ?? 0,
  minAge: game?.minAge ?? 0,
  complexity: game?.complexity ?? 0,
});

export class GameUpdateUsecase extends Usecase<
  GameUpdateState,
  GameUpdateAction,
  GameUpdateParams
> {
  params: GameUpdateParams;
  gameRepository: GameRepository;
  gameCategoryRepository: GameCategoryRepository;

  constructor(
    gameRepository: GameRepository,
    gameCategoryRepository: GameCategoryRepository,
    params: GameUpdateParams
  ) {
    super();
    this.gameRepository = gameRepository;
    this.gameCategoryRepository = gameCategoryRepository;
    this.params = params;
  }

  getInitialState(): GameUpdateState {
    const { game, gameCategories } = this.params;
    return {
      type: game !== null && gameCategories.length > 0 ? 'loaded' : 'idle',
      errorMessage: null,
      values: toGameForm(game),
      gameCategories,
    };
  }

  getNextState(
    state: GameUpdateState,
    action: GameUpdateAction
  ): GameUpdateState {
    return match([state, action])
      .returnType<GameUpdateState>()
      .with(
        [{ type: P.union('idle', 'error') }, { type: 'FETCH' }],
        ([state]) => ({ ...state, type: 'loading', errorMessage: null })
      )
      .with(
        [{ type: 'loading' }, { type: 'FETCH_SUCCESS' }],
        ([state, { values, gameCategories }]) => ({
          ...state,
          type: 'loaded',
          values,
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
    state: GameUpdateState,
    dispatch: (action: GameUpdateAction) => void
  ): void {
    match(state)
      .with({ type: 'idle' }, () => dispatch({ type: 'FETCH' }))
      .with({ type: 'loading' }, () => {
        Promise.all([
          this.gameRepository.fetchGameById(this.params.gameId),
          this.gameCategoryRepository.fetchGameCategoryList(),
        ])
          .then(([game, gameCategories]) =>
            dispatch({
              type: 'FETCH_SUCCESS',
              values: toGameForm(game),
              gameCategories,
            })
          )
          .catch(() =>
            dispatch({
              type: 'FETCH_ERROR',
              errorMessage: 'Failed to fetch game',
            })
          );
      })
      .with({ type: 'submitting' }, ({ values }) => {
        this.gameRepository
          .updateGame(values, this.params.gameId)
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
