import { useToastController } from '@tamagui/toast';
import { useEffect } from 'react';
import { useRouter } from 'solito/router';
import { match, P } from 'ts-pattern';
import {
  AuthLogoutUsecase,
  ProfileFindUsecase,
  GameUpdateUsecase,
} from '../../../domain';
import {
  GameUpdateScreen,
  GameUpdateScreenProps,
} from '../../views/screens/pos/GameUpdateScreen';
import { useAuthLogout, useCurrentProfile, useUsecase } from '../hooks';

type GameFormVariant = GameUpdateScreenProps['variant'];

export type GameUpdateHandlerProps = {
  authLogoutUsecase: AuthLogoutUsecase;
  profileFindUsecase: ProfileFindUsecase;
  gameUpdateUsecase: GameUpdateUsecase;
};

export const GameUpdateHandler = ({
  authLogoutUsecase,
  profileFindUsecase,
  gameUpdateUsecase,
}: GameUpdateHandlerProps) => {
  const router = useRouter();
  const toast = useToastController();
  const authLogout = useAuthLogout(authLogoutUsecase);
  const currentProfile = useCurrentProfile(profileFindUsecase);
  const gameUpdate = useUsecase(gameUpdateUsecase);

  useEffect(() => {
    if (gameUpdate.state.type === 'submitSuccess') {
      toast.show('Update Game Success');
      router.push('/games');
    } else if (gameUpdate.state.type === 'submitError') {
      toast.show('Update Game Error');
    }
  }, [gameUpdate.state.type, toast, router]);

  return (
    <GameUpdateScreen
      onLogoutPress={() => authLogout.dispatch({ type: 'LOGOUT' })}
      currentProfile={currentProfile}
      variant={match(gameUpdate.state)
        .returnType<GameFormVariant>()
        .with({ type: P.union('idle', 'loading') }, () => ({ type: 'loading' }))
        .with({ type: 'error' }, () => ({
          type: 'error',
          onRetryButtonPress: () => gameUpdate.dispatch({ type: 'FETCH' }),
        }))
        .otherwise(() => ({ type: 'loaded' }))}
      defaultValues={gameUpdate.state.values}
      categorySelectOptions={gameUpdate.state.gameCategories.map(
        ({ id, name }) => ({
          label: name,
          value: id,
        })
      )}
      onSubmit={(values) => gameUpdate.dispatch({ type: 'SUBMIT', values })}
      isSubmitDisabled={
        gameUpdate.state.type === 'submitting' ||
        gameUpdate.state.type === 'submitSuccess'
      }
      isSubmitting={gameUpdate.state.type === 'submitting'}
      serverError={gameUpdate.state.errorMessage ?? undefined}
    />
  );
};
