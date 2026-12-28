import { useCallback } from 'react';
import { useRouter } from 'solito/router';
import { match, P } from 'ts-pattern';
import {
  AuthLogoutUsecase,
  VariantListUsecase,
  ProfileFindUsecase,
} from '../../../domain';
import { useFocusEffect } from '../../../utils';
import { useAuthLogout, useUsecase, useCurrentProfile } from '../hooks';
import {
  RecipeListScreen,
  RecipeListScreenProps,
} from '../../views/screens/pos/RecipeListScreen';

export type RecipeListHandlerProps = {
  authLogoutUsecase: AuthLogoutUsecase;
  profileFindUsecase: ProfileFindUsecase;
  variantListUsecase: VariantListUsecase;
};

export const RecipeListHandler = ({
  authLogoutUsecase,
  profileFindUsecase,
  variantListUsecase,
}: RecipeListHandlerProps) => {
  const authLogout = useAuthLogout(authLogoutUsecase);
  const currentProfile = useCurrentProfile(profileFindUsecase);
  const variantList = useUsecase(variantListUsecase);
  const router = useRouter();

  const { dispatch: dispatchVariantList } = variantList;

  useFocusEffect(
    useCallback(() => {
      dispatchVariantList({ type: 'FETCH' });
    }, [dispatchVariantList])
  );

  return (
    <RecipeListScreen
      onLogoutPress={() => authLogout.dispatch({ type: 'LOGOUT' })}
      currentProfile={currentProfile}
      onItemPress={(variant) => router.push(`/recipes/${variant.id}`)}
      onRetryButtonPress={() => variantList.dispatch({ type: 'FETCH' })}
      isRevalidating={variantList.state.type === 'revalidating'}
      variant={match(variantList.state)
        .returnType<RecipeListScreenProps['variant']>()
        .with({ type: P.union('idle', 'loading') }, () => ({
          type: 'loading',
        }))
        .with(
          { type: P.union('changingParams', 'loaded', 'revalidating') },
          ({ variants }) => ({
            type: variants.length > 0 ? 'loaded' : 'empty',
            items: variants,
          })
        )
        .with({ type: 'error' }, () => ({ type: 'error' }))
        .exhaustive()}
      searchValue={variantList.state.query}
      onSearchValueChange={(query) =>
        variantList.dispatch({
          type: 'CHANGE_PARAMS',
          query,
          page: 1,
          fetchDebounceDelay: 600,
        })
      }
      currentPage={variantList.state.page}
      onPageChange={(page) =>
        variantList.dispatch({ type: 'CHANGE_PARAMS', page })
      }
      totalItem={variantList.state.totalItem}
      itemPerPage={variantList.state.itemPerPage}
    />
  );
};
