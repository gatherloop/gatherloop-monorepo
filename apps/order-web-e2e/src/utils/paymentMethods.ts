export const isCashPaymentEnabled =
  process.env['E2E_CASH_PAYMENT_ENABLED'] === 'true';

export const cashPaymentDisabledReason =
  'Needs E2E_CASH_PAYMENT_ENABLED=true: the target order-web must be built with NEXT_PUBLIC_ORDER_CASH_PAYMENT_ENABLED=true';
