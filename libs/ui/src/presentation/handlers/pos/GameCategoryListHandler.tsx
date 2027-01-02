import { useRouter } from 'solito/router';
import {
  AuthLogoutUsecase,
  GameCategory,
  GameCategoryDeleteUsecase,
  GameCategoryListUsecase,
  ProfileFindUsecase,
} from '../../../domain';
import {
  GameCategoryListScreen,
  GameCategoryListScreenProps,
} from '../../views/screens/pos/GameCategoryListScreen';
import { match, P } from 'ts-pattern';
import { useCallback, useEffect } from 'react';
import { useToastController } from '@tamagui/toast';
import {
  useUsecase,
  useAuthLogout,
  useCurrentProfile,
  usePermission,
} from '../hooks';
import { useFocusEffect } from '../../../utils';

export type GameCategoryListHandlerProps = {
  authLogoutUsecase: AuthLogoutUsecase;
  profileFindUsecase: ProfileFindUsecase;
  gameCategoryListUsecase: GameCategoryListUsecase;
  gameCategoryDeleteUsecase: GameCategoryDeleteUsecase;
};

export const GameCategoryListHandler = ({
  authLogoutUsecase,
  profileFindUsecase,
  gameCategoryListUsecase,
  gameCategoryDeleteUsecase,
}: GameCategoryListHandlerProps) => {
  const authLogout = useAuthLogout(authLogoutUsecase);
  const currentProfile = useCurrentProfile(profileFindUsecase);
  const can = usePermission();
  const gameCategoryList = useUsecase(gameCategoryListUsecase);
  const gameCategoryDelete = useUsecase(gameCategoryDeleteUsecase);
  const router = useRouter();
  const toast = useToastController();

  useFocusEffect(
    useCallback(() => {
      gameCategoryList.dispatch({ type: 'FETCH' });
    }, [gameCategoryList.dispatch])
  );

  useEffect(() => {
    match(gameCategoryDelete.state)
      .with({ type: 'deletingSuccess' }, () => {
        toast.show('Delete Game Category Success');
        gameCategoryList.dispatch({ type: 'FETCH' });
      })
      .with({ type: 'deletingError' }, ({ errorMessage }) => {
        toast.show(errorMessage ?? 'Delete Game Category Error');
      })
      .otherwise(() => undefined);
  }, [gameCategoryDelete.state, gameCategoryList, toast]);

  return (
    <GameCategoryListScreen
      onLogoutPress={() => authLogout.dispatch({ type: 'LOGOUT' })}
      currentProfile={currentProfile}
      onEditMenuPress={
        can('game_category.update')
          ? (gameCategory: GameCategory) =>
              router.push(`/game-categories/${gameCategory.id}`)
          : undefined
      }
      onItemPress={
        can('game_category.update')
          ? (gameCategory: GameCategory) =>
              router.push(`/game-categories/${gameCategory.id}`)
          : undefined
      }
      onDeleteMenuPress={
        can('game_category.delete')
          ? (gameCategory: GameCategory) =>
              gameCategoryDelete.dispatch({
                type: 'SHOW_CONFIRMATION',
                gameCategoryId: gameCategory.id,
              })
          : undefined
      }
      onEmptyActionPress={
        can('game_category.create')
          ? () => router.push('/game-categories/create')
          : undefined
      }
      onRetryButtonPress={() => gameCategoryList.dispatch({ type: 'FETCH' })}
      isRevalidating={gameCategoryList.state.type === 'revalidating'}
      variant={match(gameCategoryList.state)
        .returnType<GameCategoryListScreenProps['variant']>()
        .with({ type: P.union('idle', 'loading') }, () => ({ type: 'loading' }))
        .with(
          { type: P.union('loaded', 'revalidating') },
          ({ gameCategories }) => ({
            type: gameCategories.length > 0 ? 'loaded' : 'empty',
            gameCategories,
          })
        )
        .with({ type: 'error' }, () => ({ type: 'error' }))
        .exhaustive()}
      isDeleteButtonDisabled={gameCategoryDelete.state.type === 'deleting'}
      isDeleteModalOpen={match(gameCategoryDelete.state.type)
        .with(
          P.union('shown', 'deleting', 'deletingError', 'deletingSuccess'),
          () => true
        )
        .otherwise(() => false)}
      onDeleteCancel={() =>
        gameCategoryDelete.dispatch({ type: 'HIDE_CONFIRMATION' })
      }
      onDeleteConfirm={() => gameCategoryDelete.dispatch({ type: 'DELETE' })}
    />
  );
};
