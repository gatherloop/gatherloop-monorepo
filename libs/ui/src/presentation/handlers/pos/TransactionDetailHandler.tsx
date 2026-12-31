import { useEffect } from 'react';
import { match, P } from 'ts-pattern';
import { useUsecase, useAuthLogout, useTransactionComplete, useCurrentProfile, usePermission } from '../hooks';
import {
  AuthLogoutUsecase,
  TransactionCompleteUsecase,
  TransactionDetailUsecase,
  ProfileFindUsecase,
} from '../../../domain';
import { TransactionDetailScreen } from '../../views/screens/pos/TransactionDetailScreen';

export type TransactionDetailHandlerProps = {
  transactionDetailUsecase: TransactionDetailUsecase;
  transactionCompleteUsecase: TransactionCompleteUsecase;
  authLogoutUsecase: AuthLogoutUsecase;
  profileFindUsecase: ProfileFindUsecase;
};

export const TransactionDetailHandler = ({
  transactionDetailUsecase,
  transactionCompleteUsecase,
  authLogoutUsecase,
  profileFindUsecase,
}: TransactionDetailHandlerProps) => {
  const transactionDetail = useUsecase(transactionDetailUsecase);
  const transactionComplete = useTransactionComplete(transactionCompleteUsecase);
  const authLogout = useAuthLogout(authLogoutUsecase);
  const currentProfile = useCurrentProfile(profileFindUsecase);
  const can = usePermission();

  useEffect(() => {
    match(transactionComplete.state)
      .with({ type: 'completingSuccess' }, () => {
        transactionDetail.dispatch({ type: 'FETCH' });
      })
      .otherwise(() => {
        // Default case, do nothing
      });
  }, [transactionComplete.state, transactionDetail]);

  const transactionId = transactionDetail.state.transaction?.id ?? null;

  return (
    <TransactionDetailScreen
      createdAt={transactionDetail.state.transaction?.createdAt ?? ''}
      name={transactionDetail.state.transaction?.name ?? ''}
      source={transactionDetail.state.transaction?.source ?? 'pos'}
      paymentMethod={transactionDetail.state.transaction?.paymentMethod ?? null}
      table={transactionDetail.state.transaction?.table ?? null}
      pagerNumber={transactionDetail.state.transaction?.pagerNumber ?? 0}
      transactionNumber={
        transactionDetail.state.transaction?.transactionNumber ?? 0
      }
      total={transactionDetail.state.transaction?.total ?? 0}
      transactionItems={
        transactionDetail.state.transaction?.transactionItems ?? []
      }
      transactionCoupons={
        transactionDetail.state.transaction?.transactionCoupons ?? []
      }
      paidAt={transactionDetail.state.transaction?.paidAt ?? undefined}
      completedAt={transactionDetail.state.transaction?.completedAt ?? null}
      walletName={transactionDetail.state.transaction?.wallet?.name}
      paidAmount={transactionDetail.state.transaction?.paidAmount ?? 0}
      onLogoutPress={() => authLogout.dispatch({ type: 'LOGOUT' })}
      currentProfile={currentProfile}
      onCompleteButtonPress={
        can('transaction.complete')
          ? () => {
            if (transactionId === null) return;
            transactionComplete.dispatch({
              type: 'SHOW_CONFIRMATION',
              transactionId,
              action: 'complete',
            });
          }
          : undefined
      }
      onUncompleteButtonPress={
        can('transaction.uncomplete')
          ? () => {
            if (transactionId === null) return;
            transactionComplete.dispatch({
              type: 'SHOW_CONFIRMATION',
              transactionId,
              action: 'uncomplete',
            });
          }
          : undefined
      }
      isCompleteModalOpen={match(transactionComplete.state.type)
        .with(
          P.union(
            'shown',
            'completing',
            'completingError',
            'completingSuccess'
          ),
          () => true
        )
        .otherwise(() => false)}
      completeAction={transactionComplete.state.action}
      isCompleteButtonDisabled={transactionComplete.state.type === 'completing'}
      onCompleteCancel={() =>
        transactionComplete.dispatch({ type: 'HIDE_CONFIRMATION' })
      }
      onCompleteConfirm={() =>
        transactionComplete.dispatch({ type: 'COMPLETE' })
      }
    />
  );
};
