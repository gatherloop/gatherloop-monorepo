import { ReactNode } from 'react';
import { YStack } from 'tamagui';
import {
  PaymentCancelAlert,
  PaymentCancelAlertProps,
} from '../../components/checkout/PaymentCancelAlert';
import {
  MenuCatalog,
  MenuCatalogGroup,
  MenuCatalogProps,
  MenuCatalogVariant,
} from '../../components/menu/MenuCatalog';
import {
  ClosedNotice,
  ClosedNoticeProps,
} from '../../components/operationalHours/ClosedNotice';
import {
  MenuItemDetailScreen,
  MenuItemDetailScreenProps,
} from './MenuItemDetailScreen';
import {
  TableResolveScreen,
  TableResolveScreenProps,
} from './TableResolveScreen';

export type MenuListScreenGroup = MenuCatalogGroup;

export type MenuListScreenVariant = MenuCatalogVariant;

export type MenuListScreenProps = Omit<MenuCatalogProps, 'notice'> & {
  tableVariant: TableResolveScreenProps['variant'];
  footer?: ReactNode;
  onHistoryPress?: () => void;
  preparingCount?: number;
  cartErrorMessage?: string | null;
  closedNotice: ClosedNoticeProps | null;
  itemDetail: (MenuItemDetailScreenProps & { isOpen: true }) | null;
  cancelConfirmation: PaymentCancelAlertProps;
};

export const MenuListScreen = ({
  tableVariant,
  footer,
  onHistoryPress,
  preparingCount,
  cartErrorMessage,
  closedNotice,
  itemDetail,
  cancelConfirmation,
  ...catalogProps
}: MenuListScreenProps) => {
  return (
    <TableResolveScreen
      variant={tableVariant}
      footer={footer}
      onHistoryPress={onHistoryPress}
      preparingCount={preparingCount}
    >
      {closedNotice && (
        <YStack marginBottom="$3">
          <ClosedNotice {...closedNotice} />
        </YStack>
      )}
      <MenuCatalog {...catalogProps} notice={cartErrorMessage} />

      {itemDetail && <MenuItemDetailScreen {...itemDetail} />}
      <PaymentCancelAlert {...cancelConfirmation} />
    </TableResolveScreen>
  );
};
