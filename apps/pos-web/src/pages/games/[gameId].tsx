import {
  ApiGameCategoryRepository,
  ApiGameRepository,
} from '@gatherloop-pos/ui';
import { GameUpdate, GameUpdateProps } from '@gatherloop-pos/ui/pos';
import { QueryClient } from '@tanstack/react-query';
import { GetServerSideProps } from 'next';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<
  GameUpdateProps,
  { gameId: string }
> = withPageAccess('game.update', async (ctx) => {
  const client = new QueryClient();
  const gameRepository = new ApiGameRepository(client);
  const gameCategoryRepository = new ApiGameCategoryRepository(client);
  const options = { headers: { Cookie: ctx.req.headers.cookie } };
  const gameId = parseInt(ctx.params?.gameId ?? '');
  const [game, gameCategories] = await Promise.all([
    gameRepository.fetchGameById(gameId, options),
    gameCategoryRepository.fetchGameCategoryList(options),
  ]);

  return { props: { gameUpdateParams: { gameId, game, gameCategories } } };
});

export default GameUpdate;
