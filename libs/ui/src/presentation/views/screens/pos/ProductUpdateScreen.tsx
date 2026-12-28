import { ScrollView } from 'tamagui';
import {
  ProductFormView,
  ProductFormViewProps,
  productUpdateFormResolver,
  Layout,
  VariantDeleteAlert,
  MaterialList,
  MaterialListProps,
} from '../../components';
import { ProductForm, Variant, Profile } from '../../../../domain';

export type ProductUpdateScreenProps = {
  defaultValues: ProductForm;
  onSubmit: (values: ProductForm) => void;
  isSubmitDisabled: boolean;
  isSubmitting: boolean;
  variant: ProductFormViewProps['variant'];
  categorySelectOptions: { label: string; value: number }[];
  variants: Variant[];
  onVariantDeleteMenuPress: (variant: Variant) => void;
  onVariantEditMenuPress: (variant: Variant) => void;
  onVariantPress: (variant: Variant) => void;
  onVariantCreatePress: () => void;
  variantDeleteAlert: {
    isOpen: boolean;
    onCancel: () => void;
    onConfirm: () => void;
    isButtonDisabled: boolean;
  };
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

export const ProductUpdateScreen = (props: ProductUpdateScreenProps) => {
  return (
    <Layout title="Update Product" showBackButton onLogoutPress={props.onLogoutPress} currentProfile={props.currentProfile}>
      <ScrollView>
        <ProductFormView
          defaultValues={props.defaultValues}
          resolver={productUpdateFormResolver}
          onSubmit={props.onSubmit}
          isSubmitDisabled={props.isSubmitDisabled}
          isSubmitting={props.isSubmitting}
          variant={props.variant}
          categorySelectOptions={props.categorySelectOptions}
          variants={props.variants}
          onVariantPress={props.onVariantPress}
          onVariantDeleteMenuPress={props.onVariantDeleteMenuPress}
          onVariantEditMenuPress={props.onVariantEditMenuPress}
          onVariantCreatePress={props.onVariantCreatePress}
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
        <VariantDeleteAlert {...props.variantDeleteAlert} />
      </ScrollView>
    </Layout>
  );
};
