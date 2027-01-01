import { NoAccess } from '@gatherloop-pos/ui/pos';
import { withPageAccess } from '../utils/withPageAccess';

export const getServerSideProps = withPageAccess(null, async () => ({
  props: {},
}));

export default function NoAccessPage() {
  return <NoAccess />;
}
