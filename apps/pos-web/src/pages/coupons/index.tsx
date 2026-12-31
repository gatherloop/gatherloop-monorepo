import { ApiCouponRepository } from '@gatherloop-pos/ui';
import {
  CouponList,
  CouponListProps,
} from '@gatherloop-pos/ui/pos';
import { GetServerSideProps } from 'next';
import { QueryClient } from '@tanstack/react-query';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<CouponListProps> = withPageAccess('coupon.view', async (ctx) => {
  const client = new QueryClient();
  const couponRepository = new ApiCouponRepository(client);
  const coupons = await couponRepository.fetchCouponList({
    headers: { Cookie: ctx.req.headers.cookie },
  });

  return {
    props: { couponListParams: { coupons } },
  };
});

export default CouponList;
