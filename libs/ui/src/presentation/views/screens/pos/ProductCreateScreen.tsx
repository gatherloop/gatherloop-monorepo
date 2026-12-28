import { ScrollView } from 'tamagui';
import {
  ProductFormView,
  ProductFormViewProps,
  productCreateFormResolver,
  Layout,
  MaterialList,
  MaterialListProps,
} from '../../components';
import { ProductForm, Variant, Profile } from '../../../../domain';

export type ProductCreateScreenProps = {
  defaultValues: ProductForm;
  onSubmit: (values: ProductForm) => void;
  isSubmitDisabled: boolean;
  isSubmitting: boolean;
  variant: ProductFormViewProps['variant'];
  categorySelectOptions: { label: string; value: number }[];
  variants: Variant[];
  onLogoutPress: () => void;
  currentProfile: Profile | null;
  materialList: {
    currentPage: number;
    itemPerPage: number;
    onPageChange: (page: number) => void;
    onRetryButtonPress: () => void;
    onSearchValueChange: (value: string) => void;
    searchValue: string;
    totalItem: number;
    variant: MaterialListProps['variant'];
  };
  serverError?: string;
};

export const ProductCreateScreen = (props: ProductCreateScreenProps) => {
  return (
    <Layout title="Create Product" showBackButton onLogoutPress={props.onLogoutPress} currentProfile={props.currentProfile}>
      <ScrollView>
        <ProductFormView
          defaultValues={props.defaultValues}
          resolver={productCreateFormResolver}
          onSubmit={props.onSubmit}
          isSubmitDisabled={props.isSubmitDisabled}
          isSubmitting={props.isSubmitting}
          variant={props.variant}
          categorySelectOptions={props.categorySelectOptions}
          variants={props.variants}
          serverError={props.serverError}
          MaterialList={(onAddMaterial) => (
            <MaterialList
              isSearchAutoFocus
              currentPage={props.materialList.currentPage}
              itemPerPage={props.materialList.itemPerPage}
              onPageChange={props.materialList.onPageChange}
              onRetryButtonPress={props.materialList.onRetryButtonPress}
              onSearchValueChange={props.materialList.onSearchValueChange}
              searchValue={props.materialList.searchValue}
              totalItem={props.materialList.totalItem}
              variant={props.materialList.variant}
              onItemPress={onAddMaterial}
            />
          )}
        />
      </ScrollView>
    </Layout>
  );
};
