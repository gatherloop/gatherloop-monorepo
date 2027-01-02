import {
  ApiGameRepository,
  getUrlFromCtx,
  UrlGameListQueryRepository,
} from '@gatherloop-pos/ui';
import { GameList, GameListProps } from '@gatherloop-pos/ui/pos';
import { QueryClient } from '@tanstack/react-query';
import { GetServerSideProps } from 'next';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<GameListProps> =
  withPageAccess('game.view', async (ctx) => {
    const url = getUrlFromCtx(ctx);
    const client = new QueryClient();
    const gameRepository = new ApiGameRepository(client);
    const gameListQueryRepository = new UrlGameListQueryRepository();
    const page = gameListQueryRepository.getPage(url);
    const itemPerPage = gameListQueryRepository.getItemPerPage(url);
    const sortBy = gameListQueryRepository.getSortBy(url);
    const orderBy = gameListQueryRepository.getOrderBy(url);
    const query = gameListQueryRepository.getSearchQuery(url);
    const { games, totalItem } = await gameRepository.fetchGameList(
      {
        page,
        itemPerPage,
        orderBy,
        query,
        sortBy,
      },
      {
        headers: { Cookie: ctx.req.headers.cookie },
      }
    );

    return {
      props: {
        gameListParams: {
          games,
          totalItem,
          itemPerPage,
          orderBy,
          page,
          query,
          sortBy,
        },
      },
    };
  });

export default GameList;
