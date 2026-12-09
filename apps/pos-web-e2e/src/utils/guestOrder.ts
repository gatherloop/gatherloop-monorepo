import { randomUUID } from 'crypto';
import {
  CartItemCreateRequest,
  CartUpdateTableRequest,
  cartItemCreate,
  cartUpdateTable,
  Payment,
  paymentCheckout,
  PaymentCheckoutRequest,
} from '@gatherloop-pos/api-contract';

export type GuestOrderInput = CartUpdateTableRequest &
  CartItemCreateRequest &
  PaymentCheckoutRequest;

// The staff /transactions endpoint always records source='pos', so a source='order' row needs the guest cart flow.
export async function checkoutGuestOrder({
  tableCode,
  variantId,
  amount,
  note,
  ...checkout
}: GuestOrderInput): Promise<Payment> {
  const options = { headers: { 'X-Session-Id': randomUUID() } };
  await cartUpdateTable({ tableCode }, options);
  await cartItemCreate({ variantId, amount, note }, options);
  return (await paymentCheckout(checkout, options)).data;
}
