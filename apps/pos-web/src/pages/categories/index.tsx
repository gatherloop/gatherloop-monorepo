import { ApiCategoryRepository } from '@gatherloop-pos/ui';
import {
  CategoryList,
  CategoryListProps,
} from '@gatherloop-pos/ui/pos';
import { GetServerSideProps } from 'next';
import { QueryClient } from '@tanstack/react-query';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<CategoryListProps> = withPageAccess('category.view', async (ctx) => {
  const client = new QueryClient();
  const categoryRepository = new ApiCategoryRepository(client);
  const categories = await categoryRepository.fetchCategoryList({
    headers: { Cookie: ctx.req.headers.cookie },
  });

  return {
    props: { categoryListParams: { categories } },
  };
});

export default CategoryList;
