import { ScrollView } from 'tamagui';
import {
  TagFormView,
  TagFormViewProps,
  Layout,
} from '../../components';
import { TagForm, Profile } from '../../../../domain';

export type TagUpdateScreenProps = {
  onLogoutPress: () => void;
  currentProfile: Profile | null;
  defaultValues: TagForm;
  isSubmitDisabled: boolean;
  isSubmitting: boolean;
  onSubmit: (values: TagForm) => void;
  variant: TagFormViewProps['variant'];
  serverError?: string;
};

export const TagUpdateScreen = ({
  defaultValues,
  isSubmitDisabled,
  isSubmitting,
  onLogoutPress,
  currentProfile,
  onSubmit,
  variant,
  serverError,
}: TagUpdateScreenProps) => {
  return (
    <Layout
      onLogoutPress={onLogoutPress}
      currentProfile={currentProfile}
      title="Update Tag"
      showBackButton
    >
      <ScrollView>
        <TagFormView
          defaultValues={defaultValues}
          isSubmitDisabled={isSubmitDisabled}
          isSubmitting={isSubmitting}
          onSubmit={onSubmit}
          variant={variant}
          serverError={serverError}
        />
      </ScrollView>
    </Layout>
  );
};
