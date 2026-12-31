import { ApiCategoryRepository } from '@gatherloop-pos/ui';
import {
  ProductCreate,
  ProductCreateProps,
} from '@gatherloop-pos/ui/pos';
import { GetServerSideProps } from 'next';
import { QueryClient } from '@tanstack/react-query';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<
  ProductCreateProps
> = withPageAccess('product.create', async (ctx) => {
  const client = new QueryClient();
  const categoryRepository = new ApiCategoryRepository(client);
  const categories = await categoryRepository.fetchCategoryList({
    headers: { Cookie: ctx.req.headers.cookie },
  });

  return {
    props: { productCreateParams: { categories } },
  };
});

export default ProductCreate;
