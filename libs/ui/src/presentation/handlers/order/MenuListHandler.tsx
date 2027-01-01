import { useEffect } from 'react';
import { match, P } from 'ts-pattern';
import { useRouter } from 'solito/router';
import { CartUsecase } from '../../../domain/usecases/cart';
import {
  MenuItemDetailState,
  MenuItemDetailUsecase,
} from '../../../domain/usecases/menuItemDetail';
import { MenuListUsecase } from '../../../domain/usecases/menuList';
import { OperationalStatusUsecase } from '../../../domain/usecases/operationalStatus';
import { PaymentCancelUsecase } from '../../../domain/usecases/paymentCancel';
import { TableResolveUsecase } from '../../../domain/usecases/tableResolve';
import { getNextOpeningLabel } from '../../../utils/nextOpeningLabel';
import { CartBar } from '../../views/components/cart/CartBar';
import { PendingPaymentBar } from '../../views/components/cart/PendingPaymentBar';
import { useUsecase } from '../hooks/useUsecase';
import { useCart } from '../hooks/useCart';
import { useMenuCatalog } from '../hooks/useMenuCatalog';
import { useTableResolve } from '../hooks/useTableResolve';
import {
  MenuListScreen,
  MenuListScreenProps,
} from '../../views/screens/order/MenuListScreen';
import { TableResolveScreenProps } from '../../views/screens/order/TableResolveScreen';

export type MenuListHandlerProps = {
  tableResolveUsecase: TableResolveUsecase;
  menuListUsecase: MenuListUsecase;
  menuItemDetailUsecase: MenuItemDetailUsecase;
  cartUsecase: CartUsecase;
  paymentCancelUsecase: PaymentCancelUsecase;
  operationalStatusUsecase: OperationalStatusUsecase;
  preparingCount?: number;
};

function toCtaState(
  state: MenuItemDetailState
): 'ready' | 'incomplete' | 'resolving' {
  if (state.type === 'resolvingVariant') return 'resolving';
  if (state.type === 'ready') return 'ready';
  return 'incomplete';
}

function buildValidationMessage(missingOptionNames: string[]): string | null {
  if (missingOptionNames.length === 0) return null;
  if (missingOptionNames.length === 1) {
    return `Pilih ${missingOptionNames[0]} dulu ya`;
  }
  const last = missingOptionNames[missingOptionNames.length - 1];
  const rest = missingOptionNames.slice(0, -1).join(', ');
  return `Lengkapi pilihan ${rest} dan ${last}`;
}

export const MenuListHandler = ({
  tableResolveUsecase,
  menuListUsecase,
  menuItemDetailUsecase,
  cartUsecase,
  paymentCancelUsecase,
  operationalStatusUsecase,
  preparingCount,
}: MenuListHandlerProps) => {
  const tableResolve = useTableResolve(tableResolveUsecase);
  const { menuItemDetail, catalogProps, itemDetail, missingOptionNames } =
    useMenuCatalog(menuListUsecase, menuItemDetailUsecase);
  const cart = useCart(cartUsecase);
  const operationalStatus = useUsecase(operationalStatusUsecase);
  const router = useRouter();

  const { status } = operationalStatus.state;
  const currentCart = cart.state.cart;
  const pendingPayment = currentCart?.pendingPayment ?? null;

  const paymentCancel = useUsecase(paymentCancelUsecase);

  useEffect(() => {
    if (paymentCancel.state.type !== 'settled' || !paymentCancel.state.result) {
      return;
    }
    const { result } = paymentCancel.state;
    paymentCancel.dispatch({ type: 'ACKNOWLEDGE' });

    if (result.status === 'paid') {
      router.push(`/orders/${result.reference}`);
      return;
    }

    const { variant, amount, note } = menuItemDetail.state;
    if (variant) {
      cart.dispatch({ type: 'ADD_ITEM', variantId: variant.id, amount, note });
    }
    menuItemDetail.dispatch({ type: 'CLEAR_PRODUCT' });
  }, [
    paymentCancel.state,
    paymentCancel.dispatch,
    router,
    cart.dispatch,
    menuItemDetail.state,
    menuItemDetail.dispatch,
  ]);

  const footer = pendingPayment ? (
    <PendingPaymentBar
      method={pendingPayment.method}
      amount={pendingPayment.amount}
      expiredAt={pendingPayment.expiredAt}
      onContinuePress={() =>
        router.push(`/orders/${pendingPayment.partnerReferenceNo}`)
      }
      onCountdownElapsed={() => cart.dispatch({ type: 'FETCH' })}
    />
  ) : currentCart && currentCart.itemCount > 0 ? (
    <CartBar
      itemCount={currentCart.itemCount}
      onPress={() => router.push(`/t/${tableResolveUsecase.params.code}/cart`)}
    />
  ) : null;

  const screenItemDetail: MenuListScreenProps['itemDetail'] = itemDetail
    ? {
        ...itemDetail,
        ordering: {
          amount: menuItemDetail.state.amount,
          onAmountChange: (amount) =>
            menuItemDetail.dispatch({ type: 'CHANGE_AMOUNT', amount }),
          note: menuItemDetail.state.note,
          onNoteChange: (note) =>
            menuItemDetail.dispatch({ type: 'CHANGE_NOTE', note }),
          ctaState: toCtaState(menuItemDetail.state),
          validationMessage: menuItemDetail.state.isValidationVisible
            ? buildValidationMessage(missingOptionNames)
            : null,
          onAddToCartPress: () => {
            if (missingOptionNames.length > 0) {
              menuItemDetail.dispatch({ type: 'SHOW_VALIDATION' });
              return;
            }
            const { variant, amount, note } = menuItemDetail.state;
            if (!variant) return;
            cart.dispatch({
              type: 'ADD_ITEM',
              variantId: variant.id,
              amount,
              note,
            });
            menuItemDetail.dispatch({ type: 'CLEAR_PRODUCT' });
          },
          lockedNotice: pendingPayment
            ? {
                onContinuePress: () =>
                  router.push(`/orders/${pendingPayment.partnerReferenceNo}`),
                cancelAction: pendingPayment.canCancel
                  ? {
                      label: 'Batalkan & tambah item',
                      onPress: () =>
                        paymentCancel.dispatch({
                          type: 'REQUEST',
                          reference: pendingPayment.partnerReferenceNo,
                          method: pendingPayment.method,
                        }),
                    }
                  : null,
              }
            : null,
        },
      }
    : null;

  const cancelConfirmation = {
    isOpen:
      paymentCancel.state.type === 'confirming' ||
      paymentCancel.state.type === 'cancelling',
    method:
      paymentCancel.state.type === 'confirming' ||
      paymentCancel.state.type === 'cancelling'
        ? paymentCancel.state.method
        : pendingPayment?.method ?? 'qris',
    isCancelling: paymentCancel.state.type === 'cancelling',
    onConfirm: () => paymentCancel.dispatch({ type: 'CONFIRM' }),
    onDismiss: () => paymentCancel.dispatch({ type: 'DISMISS' }),
  };

  return (
    <MenuListScreen
      tableVariant={match(tableResolve.state)
        .returnType<TableResolveScreenProps['variant']>()
        .with({ type: P.union('idle', 'resolving') }, () => ({
          type: 'resolving',
        }))
        .with({ type: 'noCode' }, () => ({ type: 'noQr' }))
        .with({ type: 'notFound' }, () => ({ type: 'invalidQr' }))
        .with({ type: 'error' }, () => ({
          type: 'error',
          onRetryButtonPress: () => tableResolve.dispatch({ type: 'FETCH' }),
        }))
        .with({ type: 'resolved' }, ({ table }) =>
          table
            ? { type: 'resolved', table }
            : {
                type: 'error',
                onRetryButtonPress: () =>
                  tableResolve.dispatch({ type: 'FETCH' }),
              }
        )
        .exhaustive()}
      footer={footer}
      {...catalogProps}
      onHistoryPress={() => router.push('/orders')}
      preparingCount={preparingCount}
      closedNotice={
        status && !status.isOpen
          ? { nextOpeningLabel: getNextOpeningLabel(status) }
          : null
      }
      cartErrorMessage={
        !pendingPayment && cart.state.errorMessage
          ? cart.state.errorMessage
          : null
      }
      itemDetail={screenItemDetail}
      cancelConfirmation={cancelConfirmation}
    />
  );
};
