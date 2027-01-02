import { useRouter } from 'solito/router';
import {
  AuthLogoutUsecase,
  GameCategoryCreateUsecase,
  ProfileFindUsecase,
} from '../../../domain';
import { match, P } from 'ts-pattern';
import { useEffect } from 'react';
import { useToastController } from '@tamagui/toast';
import { useUsecase, useAuthLogout, useCurrentProfile } from '../hooks';
import {
  GameCategoryCreateScreen,
  GameCategoryCreateScreenProps,
} from '../../views/screens/pos/GameCategoryCreateScreen';

export type GameCategoryCreateHandlerProps = {
  authLogoutUsecase: AuthLogoutUsecase;
  profileFindUsecase: ProfileFindUsecase;
  gameCategoryCreateUsecase: GameCategoryCreateUsecase;
};

export const GameCategoryCreateHandler = ({
  authLogoutUsecase,
  profileFindUsecase,
  gameCategoryCreateUsecase,
}: GameCategoryCreateHandlerProps) => {
  const authLogout = useAuthLogout(authLogoutUsecase);
  const currentProfile = useCurrentProfile(profileFindUsecase);
  const gameCategoryCreate = useUsecase(gameCategoryCreateUsecase);
  const router = useRouter();
  const toast = useToastController();

  useEffect(() => {
    if (gameCategoryCreate.state.type === 'submitSuccess') {
      toast.show('Create Game Category Success');
      router.push('/game-categories');
    } else if (gameCategoryCreate.state.type === 'submitError') {
      toast.show('Create Game Category Error');
    }
  }, [gameCategoryCreate.state.type, toast, router]);

  return (
    <GameCategoryCreateScreen
      onLogoutPress={() => authLogout.dispatch({ type: 'LOGOUT' })}
      currentProfile={currentProfile}
      defaultValues={gameCategoryCreate.state.values}
      isSubmitDisabled={
        gameCategoryCreate.state.type === 'submitting' ||
        gameCategoryCreate.state.type === 'submitSuccess'
      }
      isSubmitting={gameCategoryCreate.state.type === 'submitting'}
      serverError={
        gameCategoryCreate.state.type === 'submitError'
          ? gameCategoryCreate.state.errorMessage ?? undefined
          : undefined
      }
      onSubmit={(values) =>
        gameCategoryCreate.dispatch({ type: 'SUBMIT', values })
      }
      variant={match(gameCategoryCreate.state)
        .returnType<GameCategoryCreateScreenProps['variant']>()
        .with({ type: 'loaded' }, () => ({ type: 'loaded' }))
        .with(
          {
            type: P.union('submitting', 'submitSuccess', 'submitError'),
          },
          () => ({
            type: 'loaded',
          })
        )
        .exhaustive()}
    />
  );
};
