import { CouponCreate } from '@gatherloop-pos/ui/pos';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps = withPageAccess(
  'coupon.create',
  async () => ({ props: {} })
);

export default CouponCreate;
