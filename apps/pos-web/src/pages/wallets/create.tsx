import { WalletCreate } from '@gatherloop-pos/ui/pos';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps = withPageAccess(
  'wallet.create',
  async () => ({ props: {} })
);

export default WalletCreate;
