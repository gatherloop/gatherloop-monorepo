import { ApiTagRepository } from '@gatherloop-pos/ui';
import {
  TagList,
  TagListProps,
} from '@gatherloop-pos/ui/pos';
import { GetServerSideProps } from 'next';
import { QueryClient } from '@tanstack/react-query';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<TagListProps> = withPageAccess('tag.view', async (ctx) => {
  const client = new QueryClient();
  const tagRepository = new ApiTagRepository(client);
  const tags = await tagRepository.fetchTagList({
    headers: { Cookie: ctx.req.headers.cookie },
  });

  return {
    props: { tagListParams: { tags } },
  };
});

export default TagList;
