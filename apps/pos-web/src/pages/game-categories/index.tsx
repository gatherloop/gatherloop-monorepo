import { ApiGameCategoryRepository } from '@gatherloop-pos/ui';
import {
  GameCategoryList,
  GameCategoryListProps,
} from '@gatherloop-pos/ui/pos';
import { GetServerSideProps } from 'next';
import { QueryClient } from '@tanstack/react-query';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<GameCategoryListProps> =
  withPageAccess('game_category.view', async (ctx) => {
    const client = new QueryClient();
    const gameCategoryRepository = new ApiGameCategoryRepository(client);
    const gameCategories = await gameCategoryRepository.fetchGameCategoryList({
      headers: { Cookie: ctx.req.headers.cookie },
    });

    return {
      props: { gameCategoryListParams: { gameCategories } },
    };
  });

export default GameCategoryList;
