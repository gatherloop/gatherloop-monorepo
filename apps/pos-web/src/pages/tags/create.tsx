import { TagCreate } from '@gatherloop-pos/ui/pos';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps = withPageAccess(
  'tag.create',
  async () => ({ props: {} })
);

export default TagCreate;
