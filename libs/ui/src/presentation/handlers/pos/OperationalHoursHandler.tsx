import { useEffect } from 'react';
import { useToastController } from '@tamagui/toast';
import { match, P } from 'ts-pattern';
import {
  AuthLogoutUsecase,
  OperationalHoursUpdateUsecase,
  ProfileFindUsecase,
} from '../../../domain';
import {
  useAuthLogout,
  useCurrentProfile,
  usePermission,
  useUsecase,
} from '../hooks';
import {
  OperationalHoursScreen,
  OperationalHoursScreenProps,
} from '../../views/screens/pos/OperationalHoursScreen';

export type OperationalHoursHandlerProps = {
  authLogoutUsecase: AuthLogoutUsecase;
  profileFindUsecase: ProfileFindUsecase;
  operationalHoursUpdateUsecase: OperationalHoursUpdateUsecase;
};

export const OperationalHoursHandler = ({
  authLogoutUsecase,
  profileFindUsecase,
  operationalHoursUpdateUsecase,
}: OperationalHoursHandlerProps) => {
  const authLogout = useAuthLogout(authLogoutUsecase);
  const currentProfile = useCurrentProfile(profileFindUsecase);
  const operationalHours = useUsecase(operationalHoursUpdateUsecase);
  const can = usePermission();
  const toast = useToastController();

  useEffect(() => {
    if (operationalHours.state.type === 'submitSuccess') {
      toast.show('Update Operational Hours Success');
    } else if (operationalHours.state.type === 'submitError') {
      toast.show('Update Operational Hours Error');
    }
  }, [operationalHours.state.type, toast]);

  return (
    <OperationalHoursScreen
      formKey={operationalHours.state.savedCount}
      defaultValues={operationalHours.state.values}
      status={operationalHours.state.operationalHours?.status ?? null}
      onSubmit={
        can('operational_hours.update')
          ? (values) => operationalHours.dispatch({ type: 'SUBMIT', values })
          : undefined
      }
      isSubmitDisabled={
        operationalHours.state.type === 'submitting' ||
        operationalHours.state.type === 'submitSuccess'
      }
      isSubmitting={operationalHours.state.type === 'submitting'}
      serverError={
        operationalHours.state.type === 'submitError'
          ? 'Failed to save. Please try again.'
          : undefined
      }
      onLogoutPress={() => authLogout.dispatch({ type: 'LOGOUT' })}
      currentProfile={currentProfile}
      variant={match(operationalHours.state)
        .returnType<OperationalHoursScreenProps['variant']>()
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
          () => ({ type: 'loaded' })
        )
        .with({ type: 'error' }, () => ({
          type: 'error',
          onRetryButtonPress: () =>
            operationalHours.dispatch({ type: 'FETCH' }),
        }))
        .exhaustive()}
    />
  );
};
