import { RoleCreate } from '@gatherloop-pos/ui/pos';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps = withPageAccess(
  'super_admin',
  async () => ({ props: {} })
);

export default RoleCreate;
