import { QueryClient } from '@tanstack/react-query';
import { ApiCartRepository } from '../../data/api/cart';
import { ApiMenuRepository } from '../../data/api/menu';
import { ApiOperationalStatusRepository } from '../../data/api/operationalStatus';
import { ApiPaymentRepository } from '../../data/api/payment';
import { ApiPublicTableRepository } from '../../data/api/publicTable';
import { CookieSessionRepository } from '../../data/session/CookieSessionRepository';
import { UrlCartQueryRepository } from '../../data/url/cartQuery';
import { UrlMenuItemQueryRepository } from '../../data/url/menuItemQuery';
import { Category } from '../../domain/entities/Category';
import { Product } from '../../domain/entities/Product';
import { OperationalStatus } from '../../domain/entities/OperationalHours';
import { PublicTable } from '../../domain/entities/PublicTable';
import { Variant } from '../../domain/entities/Variant';
import { CartUsecase } from '../../domain/usecases/cart';
import { MenuItemDetailUsecase } from '../../domain/usecases/menuItemDetail';
import { MenuListUsecase } from '../../domain/usecases/menuList';
import { OperationalStatusUsecase } from '../../domain/usecases/operationalStatus';
import { PaymentCancelUsecase } from '../../domain/usecases/paymentCancel';
import { TableResolveUsecase } from '../../domain/usecases/tableResolve';
import { MenuListHandler } from '../../presentation/handlers/order/MenuListHandler';

export type MenuListProps = {
  sessionId: string;
  code: string;
  table?: PublicTable | null;
  products: Product[];
  categories: Category[];
  variants: Variant[];
  selectedProductId: number | null;
  preparingCount?: number;
  operationalStatus: OperationalStatus | null;
};

export function MenuList({
  sessionId,
  code,
  table,
  products,
  categories,
  variants,
  selectedProductId,
  preparingCount,
  operationalStatus,
}: MenuListProps) {
  const client = new QueryClient();
  const sessionRepository = new CookieSessionRepository(sessionId);
  const menuRepository = new ApiMenuRepository(client);
  const publicTableRepository = new ApiPublicTableRepository();
  const cartRepository = new ApiCartRepository(sessionRepository);
  const cartQueryRepository = new UrlCartQueryRepository();
  const paymentRepository = new ApiPaymentRepository(sessionRepository);
  const operationalStatusRepository = new ApiOperationalStatusRepository();
  const menuItemQueryRepository = new UrlMenuItemQueryRepository();

  const tableResolveUsecase = new TableResolveUsecase(
    publicTableRepository,
    sessionRepository,
    cartRepository,
    { code, table }
  );
  const menuListUsecase = new MenuListUsecase(menuRepository, {
    products,
    categories,
    variants,
  });
  const selectedProduct =
    selectedProductId !== null
      ? products.find((product) => product.id === selectedProductId) ?? null
      : null;
  const menuItemDetailUsecase = new MenuItemDetailUsecase(
    menuRepository,
    menuItemQueryRepository,
    { productId: selectedProductId, product: selectedProduct }
  );
  const cartUsecase = new CartUsecase(cartRepository, cartQueryRepository);
  const paymentCancelUsecase = new PaymentCancelUsecase(paymentRepository);
  const operationalStatusUsecase = new OperationalStatusUsecase(
    operationalStatusRepository,
    { status: operationalStatus }
  );

  return (
    <MenuListHandler
      tableResolveUsecase={tableResolveUsecase}
      menuListUsecase={menuListUsecase}
      menuItemDetailUsecase={menuItemDetailUsecase}
      cartUsecase={cartUsecase}
      paymentCancelUsecase={paymentCancelUsecase}
      operationalStatusUsecase={operationalStatusUsecase}
      preparingCount={preparingCount}
    />
  );
}
