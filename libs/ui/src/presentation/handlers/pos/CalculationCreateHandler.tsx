import { useRouter } from 'solito/router';
import { AuthLogoutUsecase, CalculationCreateUsecase, ProfileFindUsecase } from '../../../domain';
import { match, P } from 'ts-pattern';
import { useEffect } from 'react';
import { useToastController } from '@tamagui/toast';
import { useUsecase, useAuthLogout, useCurrentProfile } from '../hooks';
import {
  CalculationCreateScreen,
  CalculationCreateScreenProps,
} from '../../views/screens/pos/CalculationCreateScreen';

export type CalculationCreateHandlerProps = {
  authLogoutUsecase: AuthLogoutUsecase;
  profileFindUsecase: ProfileFindUsecase;
  calculationCreateUsecase: CalculationCreateUsecase;
};

export const CalculationCreateHandler = ({
  authLogoutUsecase,
  profileFindUsecase,
  calculationCreateUsecase,
}: CalculationCreateHandlerProps) => {
  const authLogout = useAuthLogout(authLogoutUsecase);
  const currentProfile = useCurrentProfile(profileFindUsecase);
  const calculationCreate = useUsecase(calculationCreateUsecase);

  const router = useRouter();
  const toast = useToastController();

  useEffect(() => {
    if (calculationCreate.state.type === 'submitSuccess') {
      toast.show('Create Calculation Success');
      router.push('/calculations');
    } else if (calculationCreate.state.type === 'submitError') {
      toast.show('Create Calculation Error');
    }
  }, [calculationCreate.state.type, toast, router]);

  return (
    <CalculationCreateScreen
      onLogoutPress={() => authLogout.dispatch({ type: 'LOGOUT' })}
      currentProfile={currentProfile}
      defaultValues={calculationCreate.state.values}
      getTotalWallet={(totalWallet, walletId) => {
        return isNaN(totalWallet)
          ? calculationCreate.state.wallets.find(
              (wallet) => wallet.id === walletId
            )?.balance ?? 0
          : totalWallet;
      }}
      isSubmitDisabled={
        calculationCreate.state.type === 'submitting' ||
        calculationCreate.state.type === 'submitSuccess'
      }
      isSubmitting={calculationCreate.state.type === 'submitting'}
      serverError={
        calculationCreate.state.type === 'submitError'
          ? 'Failed to submit. Please try again.'
          : undefined
      }
      onSubmit={(values) =>
        calculationCreate.dispatch({ type: 'SUBMIT', values })
      }
      variant={match(calculationCreate.state)
        .returnType<CalculationCreateScreenProps['variant']>()
        .with({ type: P.union('idle', 'loading') }, () => ({ type: 'loading' }))
        .with(
          {
            type: P.union(
              'loaded',
              'submitting',
              'submitSuccess',
              'submitError'
            ),
          },
          () => ({
            type: 'loaded',
          })
        )
        .with({ type: 'error' }, () => ({
          type: 'error',
          onRetryButtonPress: () =>
            calculationCreate.dispatch({ type: 'FETCH' }),
        }))
        .exhaustive()}
      walletSelectOptions={calculationCreate.state.wallets.map((wallet) => ({
        label: wallet.name,
        value: wallet.id,
      }))}
    />
  );
};

