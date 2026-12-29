import { OrderBrandHeader } from '../../components/base/OrderBrandHeader';
import { OrderLayout } from '../../components/base/OrderLayout';
import {
  MenuCatalog,
  MenuCatalogProps,
} from '../../components/menu/MenuCatalog';
import {
  MenuItemDetailScreen,
  MenuItemDetailScreenProps,
} from './MenuItemDetailScreen';

export type MenuBrowseScreenProps = Omit<MenuCatalogProps, 'notice'> & {
  itemDetail:
    | (Omit<MenuItemDetailScreenProps, 'ordering'> & { isOpen: true })
    | null;
};

export const MenuBrowseScreen = ({
  itemDetail,
  ...catalogProps
}: MenuBrowseScreenProps) => {
  return (
    <OrderLayout header={<OrderBrandHeader tableLine="Daftar Menu" />}>
      <MenuCatalog {...catalogProps} />

      {itemDetail && <MenuItemDetailScreen {...itemDetail} ordering={null} />}
    </OrderLayout>
  );
};
