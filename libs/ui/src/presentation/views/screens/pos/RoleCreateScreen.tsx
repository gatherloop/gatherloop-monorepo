import { ScrollView } from 'tamagui';
import { RoleFormView, Layout } from '../../components';
import { RoleForm, Profile } from '../../../../domain';

export type RoleCreateScreenProps = {
  defaultValues: RoleForm;
  onSubmit: (values: RoleForm) => void;
  isSubmitDisabled: boolean;
  isSubmitting: boolean;
  onLogoutPress: () => void;
  currentProfile: Profile | null;
  serverError?: string;
};

export const RoleCreateScreen = (props: RoleCreateScreenProps) => {
  return (
    <Layout title="Create Role" showBackButton onLogoutPress={props.onLogoutPress} currentProfile={props.currentProfile}>
      <ScrollView>
        <RoleFormView
          defaultValues={props.defaultValues}
          onSubmit={props.onSubmit}
          isSubmitDisabled={props.isSubmitDisabled}
          isSubmitting={props.isSubmitting}
          variant={{ type: 'loaded' }}
          serverError={props.serverError}
        />
      </ScrollView>
    </Layout>
  );
};
