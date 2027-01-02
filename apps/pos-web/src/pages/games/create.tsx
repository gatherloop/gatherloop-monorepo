import { ApiGameCategoryRepository } from '@gatherloop-pos/ui';
import { GameCreate, GameCreateProps } from '@gatherloop-pos/ui/pos';
import { QueryClient } from '@tanstack/react-query';
import { GetServerSideProps } from 'next';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<GameCreateProps> =
  withPageAccess('game.create', async (ctx) => {
    const client = new QueryClient();
    const gameCategoryRepository = new ApiGameCategoryRepository(client);
    const gameCategories = await gameCategoryRepository.fetchGameCategoryList({
      headers: { Cookie: ctx.req.headers.cookie },
    });

    return { props: { gameCreateParams: { gameCategories } } };
  });

export default GameCreate;
