import { SizableText } from 'tamagui';
import { Layout, VariantList, VariantListProps } from '../../components';
import { Variant } from '../../../../domain';

export type RecipeListScreenProps = {
  onLogoutPress: () => void;
  onItemPress: (variant: Variant) => void;
  onRetryButtonPress: () => void;
  variant: VariantListProps['variant'];
  searchValue: string;
  onSearchValueChange: (value: string) => void;
  currentPage: number;
  onPageChange: (page: number) => void;
  totalItem: number;
  itemPerPage: number;
  isRevalidating?: boolean;
};

export const RecipeListScreen = (props: RecipeListScreenProps) => {
  return (
    <Layout onLogoutPress={props.onLogoutPress} title="Recipes">
      <SizableText size="$2" color="$gray10">
        Every menu variant, including drafts and unavailable ones. Rentals
        aren't listed. Pick one to see its full recipe.
      </SizableText>
      <VariantList
        hidePrice
        variant={props.variant}
        searchValue={props.searchValue}
        onSearchValueChange={props.onSearchValueChange}
        onRetryButtonPress={props.onRetryButtonPress}
        onPageChange={props.onPageChange}
        onItemPress={props.onItemPress}
        currentPage={props.currentPage}
        totalItem={props.totalItem}
        itemPerPage={props.itemPerPage}
        isRevalidating={props.isRevalidating}
      />
    </Layout>
  );
};
