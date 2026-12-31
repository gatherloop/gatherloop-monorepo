import { ApiCouponRepository } from '@gatherloop-pos/ui';
import {
  CouponUpdate,
  CouponUpdateProps,
} from '@gatherloop-pos/ui/pos';
import { GetServerSideProps } from 'next';
import { QueryClient } from '@tanstack/react-query';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<
  CouponUpdateProps,
  { couponId: string }
> = withPageAccess('coupon.update', async (ctx) => {
  const client = new QueryClient();
  const couponRepository = new ApiCouponRepository(client);
  const couponId = parseInt(ctx.params?.couponId ?? '');
  const coupon = await couponRepository.fetchCouponById(couponId, {
    headers: { Cookie: ctx.req.headers.cookie },
  });

  return {
    props: { couponUpdateParams: { coupon, couponId } },
  };
});

export default CouponUpdate;
