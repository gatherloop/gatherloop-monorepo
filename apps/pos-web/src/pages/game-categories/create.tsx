import { GameCategoryCreate } from '@gatherloop-pos/ui/pos';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps = withPageAccess(
  'game_category.create',
  async () => ({ props: {} })
);

export default GameCategoryCreate;
