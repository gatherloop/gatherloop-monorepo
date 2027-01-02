import { useToastController } from '@tamagui/toast';
import { useEffect } from 'react';
import { useRouter } from 'solito/router';
import { match, P } from 'ts-pattern';
import {
  AuthLogoutUsecase,
  ProfileFindUsecase,
  GameCreateUsecase,
} from '../../../domain';
import {
  GameCreateScreen,
  GameCreateScreenProps,
} from '../../views/screens/pos/GameCreateScreen';
import { useAuthLogout, useCurrentProfile, useUsecase } from '../hooks';

type GameFormVariant = GameCreateScreenProps['variant'];

export type GameCreateHandlerProps = {
  authLogoutUsecase: AuthLogoutUsecase;
  profileFindUsecase: ProfileFindUsecase;
  gameCreateUsecase: GameCreateUsecase;
};

export const GameCreateHandler = ({
  authLogoutUsecase,
  profileFindUsecase,
  gameCreateUsecase,
}: GameCreateHandlerProps) => {
  const router = useRouter();
  const toast = useToastController();
  const authLogout = useAuthLogout(authLogoutUsecase);
  const currentProfile = useCurrentProfile(profileFindUsecase);
  const gameCreate = useUsecase(gameCreateUsecase);

  useEffect(() => {
    if (gameCreate.state.type === 'submitSuccess') {
      toast.show('Create Game Success');
      router.push('/games');
    } else if (gameCreate.state.type === 'submitError') {
      toast.show('Create Game Error');
    }
  }, [gameCreate.state.type, toast, router]);

  return (
    <GameCreateScreen
      onLogoutPress={() => authLogout.dispatch({ type: 'LOGOUT' })}
      currentProfile={currentProfile}
      variant={match(gameCreate.state)
        .returnType<GameFormVariant>()
        .with({ type: P.union('idle', 'loading') }, () => ({ type: 'loading' }))
        .with({ type: 'error' }, () => ({
          type: 'error',
          onRetryButtonPress: () => gameCreate.dispatch({ type: 'FETCH' }),
        }))
        .otherwise(() => ({ type: 'loaded' }))}
      defaultValues={gameCreate.state.values}
      categorySelectOptions={gameCreate.state.gameCategories.map(
        ({ id, name }) => ({
          label: name,
          value: id,
        })
      )}
      onSubmit={(values) => gameCreate.dispatch({ type: 'SUBMIT', values })}
      isSubmitDisabled={
        gameCreate.state.type === 'submitting' ||
        gameCreate.state.type === 'submitSuccess'
      }
      isSubmitting={gameCreate.state.type === 'submitting'}
      serverError={gameCreate.state.errorMessage ?? undefined}
    />
  );
};
