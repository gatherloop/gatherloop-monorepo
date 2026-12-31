import { ApiVariantRepository, toSerializableProps } from '@gatherloop-pos/ui';
import { RecipeDetail, RecipeDetailProps } from '@gatherloop-pos/ui/pos';
import { QueryClient } from '@tanstack/react-query';
import { GetServerSideProps } from 'next';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<
  RecipeDetailProps,
  { variantId: string }
> = withPageAccess('recipe.view', async (ctx) => {
  const client = new QueryClient();
  const variantRepository = new ApiVariantRepository(client);
  const variantId = parseInt(ctx.params?.variantId ?? '');
  const variant = await variantRepository.fetchVariantById(variantId, {
    headers: { Cookie: ctx.req.headers.cookie },
  });

  return {
    props: toSerializableProps({
      recipeDetailParams: { variantId, variant },
    }),
  };
});

export default RecipeDetail;
