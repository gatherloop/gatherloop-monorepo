import { useRouter } from 'solito/router';
import {
  AuthLogoutUsecase,
  GameCategoryUpdateUsecase,
  ProfileFindUsecase,
} from '../../../domain';
import { match, P } from 'ts-pattern';
import { useEffect } from 'react';
import { useToastController } from '@tamagui/toast';
import { useUsecase, useAuthLogout, useCurrentProfile } from '../hooks';
import {
  GameCategoryUpdateScreen,
  GameCategoryUpdateScreenProps,
} from '../../views/screens/pos/GameCategoryUpdateScreen';

export type GameCategoryUpdateHandlerProps = {
  authLogoutUsecase: AuthLogoutUsecase;
  profileFindUsecase: ProfileFindUsecase;
  gameCategoryUpdateUsecase: GameCategoryUpdateUsecase;
};

export const GameCategoryUpdateHandler = ({
  authLogoutUsecase,
  profileFindUsecase,
  gameCategoryUpdateUsecase,
}: GameCategoryUpdateHandlerProps) => {
  const authLogout = useAuthLogout(authLogoutUsecase);
  const currentProfile = useCurrentProfile(profileFindUsecase);
  const gameCategoryUpdate = useUsecase(gameCategoryUpdateUsecase);
  const router = useRouter();
  const toast = useToastController();

  useEffect(() => {
    if (gameCategoryUpdate.state.type === 'submitSuccess') {
      toast.show('Update Game Category Success');
      router.push('/game-categories');
    } else if (gameCategoryUpdate.state.type === 'submitError') {
      toast.show('Update Game Category Error');
    }
  }, [gameCategoryUpdate.state.type, toast, router]);

  return (
    <GameCategoryUpdateScreen
      onLogoutPress={() => authLogout.dispatch({ type: 'LOGOUT' })}
      currentProfile={currentProfile}
      defaultValues={gameCategoryUpdate.state.values}
      isSubmitDisabled={
        gameCategoryUpdate.state.type === 'submitting' ||
        gameCategoryUpdate.state.type === 'submitSuccess'
      }
      isSubmitting={gameCategoryUpdate.state.type === 'submitting'}
      serverError={
        gameCategoryUpdate.state.type === 'submitError'
          ? gameCategoryUpdate.state.errorMessage ?? undefined
          : undefined
      }
      onSubmit={(values) =>
        gameCategoryUpdate.dispatch({ type: 'SUBMIT', values })
      }
      variant={match(gameCategoryUpdate.state)
        .returnType<GameCategoryUpdateScreenProps['variant']>()
        .with({ type: P.union('idle', 'loading') }, () => ({
          type: 'loading',
        }))
        .with(
          {
            type: P.union(
              'loaded',
              'submitError',
              'submitSuccess',
              'submitting'
            ),
          },
          () => ({
            type: 'loaded',
          })
        )
        .with({ type: 'error' }, () => ({
          type: 'error',
          onRetryButtonPress: () =>
            gameCategoryUpdate.dispatch({ type: 'FETCH' }),
        }))
        .exhaustive()}
    />
  );
};
