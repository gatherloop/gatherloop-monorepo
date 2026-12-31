import { CategoryCreate } from '@gatherloop-pos/ui/pos';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps = withPageAccess(
  'category.create',
  async () => ({ props: {} })
);

export default CategoryCreate;
