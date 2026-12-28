import { useRouter } from 'solito/router';
import { match, P } from 'ts-pattern';
import { useEffect } from 'react';
import { useToastController } from '@tamagui/toast';
import { useUsecase, useAuthLogout, useCurrentProfile } from '../hooks';
import { AuthLogoutUsecase, WalletCreateUsecase, ProfileFindUsecase } from '../../../domain';
import { WalletCreateScreen, WalletCreateScreenProps } from '../../views/screens/pos/WalletCreateScreen';

export type WalletCreateHandlerProps = {
  walletCreateUsecase: WalletCreateUsecase;
  authLogoutUsecase: AuthLogoutUsecase;
  profileFindUsecase: ProfileFindUsecase;
};

export const WalletCreateHandler = ({
  walletCreateUsecase,
  authLogoutUsecase,
  profileFindUsecase,
}: WalletCreateHandlerProps) => {
  const router = useRouter();
  const walletCreate = useUsecase(walletCreateUsecase);
  const authLogout = useAuthLogout(authLogoutUsecase);
  const currentProfile = useCurrentProfile(profileFindUsecase);
  const toast = useToastController();

  useEffect(() => {
    if (walletCreate.state.type === 'submitSuccess') {
      toast.show('Create Wallet Success');
      router.push('/wallets');
    } else if (walletCreate.state.type === 'submitError') {
      toast.show('Create Wallet Error');
    }
  }, [walletCreate.state.type, router, toast]);

  return (
    <WalletCreateScreen
      defaultValues={walletCreate.state.values}
      onSubmit={(values) =>
        walletCreate.dispatch({ type: 'SUBMIT', values })
      }
      isSubmitDisabled={
        walletCreate.state.type === 'submitting' ||
        walletCreate.state.type === 'submitSuccess'
      }
      isSubmitting={walletCreate.state.type === 'submitting'}
      serverError={
        walletCreate.state.type === 'submitError'
          ? 'Failed to submit. Please try again.'
          : undefined
      }
      onLogoutPress={() => authLogout.dispatch({ type: 'LOGOUT' })}
      currentProfile={currentProfile}
      variant={match(walletCreate.state)
        .returnType<WalletCreateScreenProps['variant']>()
        .with(
          {
            type: P.union('loaded', 'submitting', 'submitSuccess', 'submitError'),
          },
          () => ({ type: 'loaded' })
        )
        .exhaustive()}
    />
  );
};
