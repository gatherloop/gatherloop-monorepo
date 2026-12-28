import { ScrollView } from 'tamagui';
import { ProfileFormView, ProfileFormViewProps, Layout } from '../../components';
import { ProfileForm } from '../../../../domain';

export type ProfileUpdateScreenProps = {
  defaultValues: ProfileForm;
  onSubmit: (values: ProfileForm) => void;
  isSubmitDisabled: boolean;
  isSubmitting: boolean;
  onLogoutPress: () => void;
  variant: ProfileFormViewProps['variant'];
  serverError?: string;
};

export const ProfileUpdateScreen = (props: ProfileUpdateScreenProps) => {
  return (
    <Layout title="Profile" onLogoutPress={props.onLogoutPress}>
      <ScrollView>
        <ProfileFormView
          defaultValues={props.defaultValues}
          onSubmit={props.onSubmit}
          isSubmitDisabled={props.isSubmitDisabled}
          isSubmitting={props.isSubmitting}
          variant={props.variant}
          serverError={props.serverError}
        />
      </ScrollView>
    </Layout>
  );
};
