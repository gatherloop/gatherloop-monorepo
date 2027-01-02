import { useRouter } from 'solito/router';
import {
  AuthLogoutUsecase,
  Game,
  GameDeleteUsecase,
  GameListUsecase,
  ProfileFindUsecase,
} from '../../../domain';
import {
  GameListScreen,
  GameListScreenProps,
} from '../../views/screens/pos/GameListScreen';
import { match, P } from 'ts-pattern';
import { useEffect } from 'react';
import { useToastController } from '@tamagui/toast';
import {
  useUsecase,
  useAuthLogout,
  useGameList,
  useCurrentProfile,
  usePermission,
} from '../hooks';

export type GameListHandlerProps = {
  authLogoutUsecase: AuthLogoutUsecase;
  profileFindUsecase: ProfileFindUsecase;
  gameListUsecase: GameListUsecase;
  gameDeleteUsecase: GameDeleteUsecase;
};

export const GameListHandler = ({
  authLogoutUsecase,
  profileFindUsecase,
  gameListUsecase,
  gameDeleteUsecase,
}: GameListHandlerProps) => {
  const authLogout = useAuthLogout(authLogoutUsecase);
  const currentProfile = useCurrentProfile(profileFindUsecase);
  const can = usePermission();
  const gameList = useGameList(gameListUsecase);
  const gameDelete = useUsecase(gameDeleteUsecase);
  const router = useRouter();
  const toast = useToastController();

  useEffect(() => {
    match(gameDelete.state)
      .with({ type: 'deletingSuccess' }, () => {
        toast.show('Delete Game Success');
        gameList.dispatch({ type: 'FETCH' });
      })
      .with({ type: 'deletingError' }, ({ errorMessage }) => {
        toast.show(errorMessage ?? 'Delete Game Error');
      })
      .otherwise(() => undefined);
  }, [gameDelete.state, gameList, toast]);

  return (
    <GameListScreen
      onLogoutPress={() => authLogout.dispatch({ type: 'LOGOUT' })}
      currentProfile={currentProfile}
      onDeleteMenuPress={
        can('game.delete')
          ? (game: Game) =>
              gameDelete.dispatch({
                type: 'SHOW_CONFIRMATION',
                gameId: game.id,
              })
          : undefined
      }
      onEditMenuPress={
        can('game.update')
          ? (game: Game) => router.push(`/games/${game.id}`)
          : undefined
      }
      onItemPress={
        can('game.update')
          ? (game: Game) => router.push(`/games/${game.id}`)
          : undefined
      }
      onEmptyActionPress={
        can('game.create') ? () => router.push('/games/create') : undefined
      }
      onRetryButtonPress={() => gameList.dispatch({ type: 'FETCH' })}
      isRevalidating={gameList.state.type === 'revalidating'}
      isChangingParams={gameList.state.type === 'changingParams'}
      variant={match(gameList.state)
        .returnType<GameListScreenProps['variant']>()
        .with({ type: P.union('idle', 'loading') }, () => ({
          type: 'loading',
        }))
        .with(
          { type: P.union('changingParams', 'loaded', 'revalidating') },
          ({ games }) => ({
            type: games.length > 0 ? 'loaded' : 'empty',
            items: games,
          })
        )
        .with({ type: 'error' }, () => ({ type: 'error' }))
        .exhaustive()}
      searchValue={gameList.state.query}
      onSearchValueChange={(query: string) =>
        gameList.dispatch({
          type: 'CHANGE_PARAMS',
          query,
          page: 1,
          fetchDebounceDelay: 600,
        })
      }
      onSearchClear={() =>
        gameList.dispatch({
          type: 'CHANGE_PARAMS',
          query: '',
          page: 1,
          fetchDebounceDelay: 0,
        })
      }
      currentPage={gameList.state.page}
      onPageChange={(page: number) =>
        gameList.dispatch({ type: 'CHANGE_PARAMS', page })
      }
      totalItem={gameList.state.totalItem}
      itemPerPage={gameList.state.itemPerPage}
      isDeleteModalOpen={match(gameDelete.state.type)
        .with(
          P.union('shown', 'deleting', 'deletingError', 'deletingSuccess'),
          () => true
        )
        .otherwise(() => false)}
      isDeleteButtonDisabled={gameDelete.state.type === 'deleting'}
      onDeleteCancel={() => gameDelete.dispatch({ type: 'HIDE_CONFIRMATION' })}
      onDeleteConfirm={() => gameDelete.dispatch({ type: 'DELETE' })}
    />
  );
};
