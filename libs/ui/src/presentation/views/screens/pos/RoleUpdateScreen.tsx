import { ScrollView } from 'tamagui';
import { EmptyView, RoleFormView, RoleFormViewProps, Layout } from '../../components';
import { RoleForm, Profile } from '../../../../domain';

export type RoleUpdateScreenProps = {
  defaultValues: RoleForm;
  onSubmit: (values: RoleForm) => void;
  isSubmitDisabled: boolean;
  isSubmitting: boolean;
  onLogoutPress: () => void;
  currentProfile: Profile | null;
  variant: RoleFormViewProps['variant'] | { type: 'locked' };
  serverError?: string;
};

export const RoleUpdateScreen = (props: RoleUpdateScreenProps) => {
  return (
    <Layout
      title="Update Role"
      showBackButton
      onLogoutPress={props.onLogoutPress}
      currentProfile={props.currentProfile}
    >
      {props.variant.type === 'locked' ? (
        <EmptyView
          title="This Role is Locked"
          subtitle="Super Admin always has full access and cannot be changed"
        />
      ) : (
        <ScrollView>
          <RoleFormView
            defaultValues={props.defaultValues}
            onSubmit={props.onSubmit}
            isSubmitDisabled={props.isSubmitDisabled}
            isSubmitting={props.isSubmitting}
            variant={props.variant}
            serverError={props.serverError}
          />
        </ScrollView>
      )}
    </Layout>
  );
};
