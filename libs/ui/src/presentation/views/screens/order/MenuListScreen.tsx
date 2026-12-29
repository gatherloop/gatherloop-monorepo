import { ReactNode } from 'react';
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
  itemDetail: (MenuItemDetailScreenProps & { isOpen: true }) | null;
  cancelConfirmation: PaymentCancelAlertProps;
};

export const MenuListScreen = ({
  tableVariant,
  footer,
  onHistoryPress,
  preparingCount,
  cartErrorMessage,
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
      <MenuCatalog {...catalogProps} notice={cartErrorMessage} />

      {itemDetail && <MenuItemDetailScreen {...itemDetail} />}
      <PaymentCancelAlert {...cancelConfirmation} />
    </TableResolveScreen>
  );
};
