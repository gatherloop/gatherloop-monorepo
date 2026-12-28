import { useRouter } from 'solito/router';
import {
  AuthLogoutUsecase,
  StockCheckUpdateUsecase,
  ProfileFindUsecase,
} from '../../../domain';
import { match, P } from 'ts-pattern';
import { useEffect } from 'react';
import { useToastController } from '@tamagui/toast';
import { useUsecase, useAuthLogout, useCurrentProfile } from '../hooks';
import {
  StockCheckUpdateScreen,
  StockCheckUpdateScreenProps,
} from '../../views/screens/pos/StockCheckUpdateScreen';

export type StockCheckUpdateHandlerProps = {
  authLogoutUsecase: AuthLogoutUsecase;
  profileFindUsecase: ProfileFindUsecase;
  stockCheckUpdateUsecase: StockCheckUpdateUsecase;
};

export const StockCheckUpdateHandler = ({
  authLogoutUsecase,
  profileFindUsecase,
  stockCheckUpdateUsecase,
}: StockCheckUpdateHandlerProps) => {
  const authLogout = useAuthLogout(authLogoutUsecase);
  const currentProfile = useCurrentProfile(profileFindUsecase);
  const stockCheckUpdate = useUsecase(stockCheckUpdateUsecase);
  const router = useRouter();
  const toast = useToastController();

  useEffect(() => {
    if (stockCheckUpdate.state.type === 'submitSuccess') {
      toast.show('Update Stock Check Success');
      router.push('/stock-checks');
    } else if (stockCheckUpdate.state.type === 'submitError') {
      toast.show('Update Stock Check Error');
    }
  }, [stockCheckUpdate.state.type, router, toast]);

  return (
    <StockCheckUpdateScreen
      defaultValues={stockCheckUpdate.state.values}
      onSubmit={(values) =>
        stockCheckUpdate.dispatch({ type: 'SUBMIT', values })
      }
      isSubmitDisabled={
        stockCheckUpdate.state.type === 'submitting' ||
        stockCheckUpdate.state.type === 'submitError' ||
        stockCheckUpdate.state.type === 'submitSuccess'
      }
      isSubmitting={stockCheckUpdate.state.type === 'submitting'}
      serverError={
        stockCheckUpdate.state.type === 'submitError'
          ? 'Failed to submit. Please try again.'
          : undefined
      }
      onLogoutPress={() => authLogout.dispatch({ type: 'LOGOUT' })}
      currentProfile={currentProfile}
      variant={match(stockCheckUpdate.state)
        .returnType<StockCheckUpdateScreenProps['variant']>()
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
            stockCheckUpdate.dispatch({ type: 'FETCH' }),
        }))
        .exhaustive()}
    />
  );
};
