import { ScrollView } from 'tamagui';
import { MaterialFormView, MaterialFormViewProps, Layout } from '../../components';
import { MaterialForm, Supplier, Profile } from '../../../../domain';

export type MaterialCreateScreenProps = {
  defaultValues: MaterialForm;
  onSubmit: (values: MaterialForm) => void;
  isSubmitDisabled: boolean;
  isSubmitting: boolean;
  onLogoutPress: () => void;
  currentProfile: Profile | null;
  variant: MaterialFormViewProps['variant'];
  serverError?: string;
  suppliers: Supplier[];
  isLoadingSuppliers?: boolean;
};

export const MaterialCreateScreen = (props: MaterialCreateScreenProps) => {
  return (
    <Layout
      title="Create Material"
      showBackButton
      onLogoutPress={props.onLogoutPress}
      currentProfile={props.currentProfile}
    >
      <ScrollView>
        <MaterialFormView
          variant={props.variant}
          defaultValues={props.defaultValues}
          onSubmit={props.onSubmit}
          isSubmitDisabled={props.isSubmitDisabled}
          isSubmitting={props.isSubmitting}
          serverError={props.serverError}
          suppliers={props.suppliers}
          isLoadingSuppliers={props.isLoadingSuppliers}
        />
      </ScrollView>
    </Layout>
  );
};
