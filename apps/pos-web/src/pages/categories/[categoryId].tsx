import { ApiCategoryRepository } from '@gatherloop-pos/ui';
import {
  CategoryUpdate,
  CategoryUpdateProps,
} from '@gatherloop-pos/ui/pos';
import { GetServerSideProps } from 'next';
import { QueryClient } from '@tanstack/react-query';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<
  CategoryUpdateProps,
  { categoryId: string }
> = withPageAccess('category.update', async (ctx) => {
  const client = new QueryClient();
  const categoryRepository = new ApiCategoryRepository(client);
  const categoryId = parseInt(ctx.params?.categoryId ?? '');
  const category = await categoryRepository.fetchCategoryById(categoryId, {
    headers: { Cookie: ctx.req.headers.cookie },
  });

  return {
    props: { categoryUpdateParams: { category, categoryId } },
  };
});

export default CategoryUpdate;
