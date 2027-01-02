import { ApiGameCategoryRepository } from '@gatherloop-pos/ui';
import {
  GameCategoryUpdate,
  GameCategoryUpdateProps,
} from '@gatherloop-pos/ui/pos';
import { GetServerSideProps } from 'next';
import { QueryClient } from '@tanstack/react-query';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<
  GameCategoryUpdateProps,
  { gameCategoryId: string }
> = withPageAccess('game_category.update', async (ctx) => {
  const client = new QueryClient();
  const gameCategoryRepository = new ApiGameCategoryRepository(client);
  const gameCategoryId = parseInt(ctx.params?.gameCategoryId ?? '');
  const gameCategory = await gameCategoryRepository.fetchGameCategoryById(
    gameCategoryId,
    {
      headers: { Cookie: ctx.req.headers.cookie },
    }
  );

  return {
    props: { gameCategoryUpdateParams: { gameCategory, gameCategoryId } },
  };
});

export default GameCategoryUpdate;
