export function getOrderPaymentWalletId(): number {
  const walletId = Number(process.env['ORDER_PAYMENT_WALLET_ID']);
  if (!Number.isInteger(walletId) || walletId <= 0) {
    throw new Error(
      "ORDER_PAYMENT_WALLET_ID must be set to the target API's own ORDER_PAYMENT_WALLET_ID (see apps/order-web-e2e/.env.example)"
    );
  }
  return walletId;
}
