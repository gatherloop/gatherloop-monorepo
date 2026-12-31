import {
  ApiProductRepository,
  ApiCategoryRepository,
  ApiVariantRepository,
  toSerializableProps,
} from '@gatherloop-pos/ui';
import {
  ProductUpdate,
  ProductUpdateProps,
} from '@gatherloop-pos/ui/pos';
import { GetServerSideProps } from 'next';
import { QueryClient } from '@tanstack/react-query';
import { withPageAccess } from '../../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<
  ProductUpdateProps,
  { productId: string }
> = withPageAccess('product.update', async (ctx) => {
  const client = new QueryClient();
  const productRepository = new ApiProductRepository(client);
  const categoryRepository = new ApiCategoryRepository(client);
  const variantRepository = new ApiVariantRepository(client);

  const productId = parseInt(ctx.params?.productId ?? '');
  const categories = await categoryRepository.fetchCategoryList({
    headers: { Cookie: ctx.req.headers.cookie },
  });
  const product = await productRepository.fetchProductById(productId, {
    headers: { Cookie: ctx.req.headers.cookie },
  });
  const { variants } = await variantRepository.fetchVariantList(
    {
      itemPerPage: 1000,
      optionValueIds: [],
      orderBy: 'desc',
      page: 1,
      query: '',
      sortBy: 'created_at',
      productId,
    },
    {
      headers: { Cookie: ctx.req.headers.cookie },
    }
  );

  return {
    props: toSerializableProps({
      productUpdateParams: { product, categories, productId, variants },
    }),
  };
});

export default ProductUpdate;
