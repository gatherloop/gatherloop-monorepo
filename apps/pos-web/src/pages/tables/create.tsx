import { TableCreate } from '@gatherloop-pos/ui/pos';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps = withPageAccess(
  'table.create',
  async () => ({ props: {} })
);

export default TableCreate;
