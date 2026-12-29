import { MenuItemDetailUsecase } from '../../../domain/usecases/menuItemDetail';
import { MenuListUsecase } from '../../../domain/usecases/menuList';
import { useMenuCatalog } from '../hooks/useMenuCatalog';
import { MenuBrowseScreen } from '../../views/screens/order/MenuBrowseScreen';

export type MenuBrowseHandlerProps = {
  menuListUsecase: MenuListUsecase;
  menuItemDetailUsecase: MenuItemDetailUsecase;
};

export const MenuBrowseHandler = ({
  menuListUsecase,
  menuItemDetailUsecase,
}: MenuBrowseHandlerProps) => {
  const { catalogProps, itemDetail } = useMenuCatalog(
    menuListUsecase,
    menuItemDetailUsecase
  );

  return <MenuBrowseScreen {...catalogProps} itemDetail={itemDetail} />;
};
