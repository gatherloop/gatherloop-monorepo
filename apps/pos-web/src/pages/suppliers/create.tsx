import { SupplierCreate } from '@gatherloop-pos/ui/pos';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps = withPageAccess(
  'supplier.create',
  async () => ({ props: {} })
);

export default SupplierCreate;
