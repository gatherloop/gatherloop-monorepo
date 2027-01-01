import { ApiCartRepository } from '../../data/api/cart';
import { ApiPaymentRepository } from '../../data/api/payment';
import { ApiOperationalStatusRepository } from '../../data/api/operationalStatus';
import { ApiPublicTableRepository } from '../../data/api/publicTable';
import { CookieSessionRepository } from '../../data/session/CookieSessionRepository';
import { UrlCartQueryRepository } from '../../data/url/cartQuery';
import { PaymentMethod } from '../../domain/entities/Payment';
import { OperationalStatus } from '../../domain/entities/OperationalHours';
import { PublicTable } from '../../domain/entities/PublicTable';
import { CartUsecase } from '../../domain/usecases/cart';
import { CheckoutUsecase } from '../../domain/usecases/checkout';
import { OperationalStatusUsecase } from '../../domain/usecases/operationalStatus';
import { PaymentCancelUsecase } from '../../domain/usecases/paymentCancel';
import { TableResolveUsecase } from '../../domain/usecases/tableResolve';
import { CartHandler } from '../../presentation/handlers/order/CartHandler';

export type CartProps = {
  sessionId: string;
  code: string;
  table?: PublicTable | null;
  customerName?: string;
  customerWhatsappNumber?: string;
  preparingCount?: number;
  operationalStatus: OperationalStatus | null;
};

export function Cart({
  sessionId,
  code,
  table,
  customerName,
  customerWhatsappNumber,
  preparingCount,
  operationalStatus,
}: CartProps) {
  const sessionRepository = new CookieSessionRepository(sessionId);
  const publicTableRepository = new ApiPublicTableRepository();
  const cartRepository = new ApiCartRepository(sessionRepository);
  const cartQueryRepository = new UrlCartQueryRepository();
  const paymentRepository = new ApiPaymentRepository(sessionRepository);
  const operationalStatusRepository = new ApiOperationalStatusRepository();

  const tableResolveUsecase = new TableResolveUsecase(
    publicTableRepository,
    sessionRepository,
    cartRepository,
    { code, table }
  );

  const cartUsecase = new CartUsecase(cartRepository, cartQueryRepository);
  const enabled = process.env['NEXT_PUBLIC_ORDER_CHECKOUT_ENABLED'] === 'true';
  const isCashPaymentEnabled =
    process.env['NEXT_PUBLIC_ORDER_CASH_PAYMENT_ENABLED'] === 'true';
  const isCodPaymentEnabled =
    process.env['NEXT_PUBLIC_ORDER_COD_PAYMENT_ENABLED'] === 'true';
  const enabledMethods: PaymentMethod[] = [
    'qris',
    ...(isCashPaymentEnabled ? (['cash'] as const) : []),
    ...(isCodPaymentEnabled ? (['cod'] as const) : []),
  ];
  const cashierLocation =
    process.env['NEXT_PUBLIC_ORDER_CASHIER_LOCATION'] || 'Lantai 1';
  const checkoutUsecase = new CheckoutUsecase(paymentRepository, {
    customerName,
    customerWhatsappNumber,
    enabled,
    enabledMethods,
    cashierLocation,
  });
  const paymentCancelUsecase = new PaymentCancelUsecase(paymentRepository);
  const operationalStatusUsecase = new OperationalStatusUsecase(
    operationalStatusRepository,
    { status: operationalStatus }
  );

  return (
    <CartHandler
      tableResolveUsecase={tableResolveUsecase}
      cartUsecase={cartUsecase}
      checkoutUsecase={checkoutUsecase}
      paymentCancelUsecase={paymentCancelUsecase}
      operationalStatusUsecase={operationalStatusUsecase}
      preparingCount={preparingCount}
    />
  );
}
