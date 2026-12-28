import { ApiVariantRepository, toSerializableProps } from '@gatherloop-pos/ui';
import { RecipeDetail, RecipeDetailProps } from '@gatherloop-pos/ui/pos';
import { QueryClient } from '@tanstack/react-query';
import { GetServerSideProps } from 'next';

export const getServerSideProps: GetServerSideProps<
  RecipeDetailProps,
  { variantId: string }
> = async (ctx) => {
  const isLoggedIn = ctx.req.headers.cookie?.includes('Authorization');
  if (!isLoggedIn) {
    return {
      redirect: {
        destination: `/auth/login?redirect_to=${encodeURIComponent(
          ctx.resolvedUrl
        )}`,
        permanent: false,
      },
    };
  }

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
};

export default RecipeDetail;
