import { ScrollView } from 'tamagui';
import { ProfileFormView, ProfileFormViewProps, Layout } from '../../components';
import { Profile, ProfileForm } from '../../../../domain';

export type ProfileUpdateScreenProps = {
  defaultValues: ProfileForm;
  onSubmit: (values: ProfileForm) => void;
  isSubmitDisabled: boolean;
  isSubmitting: boolean;
  onLogoutPress: () => void;
  currentProfile: Profile | null;
  variant: ProfileFormViewProps['variant'];
  serverError?: string;
};

export const ProfileUpdateScreen = (props: ProfileUpdateScreenProps) => {
  return (
    <Layout
      title="Profile"
      onLogoutPress={props.onLogoutPress}
      currentProfile={props.currentProfile}
    >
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
