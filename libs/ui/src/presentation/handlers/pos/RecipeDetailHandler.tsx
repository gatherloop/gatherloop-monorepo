import { match } from 'ts-pattern';
import {
  AuthLogoutUsecase,
  getEffectiveMaterials,
  RecipeDetailUsecase,
} from '../../../domain';
import { useAuthLogout, useUsecase } from '../hooks';
import {
  RecipeDetailScreen,
  RecipeDetailScreenProps,
} from '../../views/screens/pos/RecipeDetailScreen';

export type RecipeDetailHandlerProps = {
  authLogoutUsecase: AuthLogoutUsecase;
  recipeDetailUsecase: RecipeDetailUsecase;
};

export const RecipeDetailHandler = ({
  authLogoutUsecase,
  recipeDetailUsecase,
}: RecipeDetailHandlerProps) => {
  const authLogout = useAuthLogout(authLogoutUsecase);
  const recipeDetail = useUsecase(recipeDetailUsecase);

  return (
    <RecipeDetailScreen
      onLogoutPress={() => authLogout.dispatch({ type: 'LOGOUT' })}
      onRetryButtonPress={() => recipeDetail.dispatch({ type: 'FETCH' })}
      variant={match(recipeDetail.state)
        .returnType<RecipeDetailScreenProps['variant']>()
        .with({ type: 'loaded' }, ({ variant }) =>
          variant
            ? {
                type: 'loaded',
                productName: variant.product.name,
                variantName: variant.name,
                optionValues: variant.values.map(
                  ({ optionValue }) => optionValue.name
                ),
                materials: getEffectiveMaterials(
                  variant.product.materials,
                  variant.materials
                ),
                productRecipe: variant.product.recipe ?? '',
                variantRecipe: variant.recipe ?? '',
              }
            : { type: 'error' }
        )
        .with({ type: 'error' }, () => ({ type: 'error' }))
        .otherwise(() => ({ type: 'loading' }))}
    />
  );
};
