import { ScrollView } from 'tamagui';
import {
  GameCategoryFormView,
  GameCategoryFormViewProps,
  Layout,
} from '../../components';
import { GameCategoryForm, Profile } from '../../../../domain';

export type GameCategoryCreateScreenProps = {
  onLogoutPress: () => void;
  currentProfile: Profile | null;
  defaultValues: GameCategoryForm;
  isSubmitDisabled: boolean;
  isSubmitting: boolean;
  onSubmit: (values: GameCategoryForm) => void;
  variant: GameCategoryFormViewProps['variant'];
  serverError?: string;
};

export const GameCategoryCreateScreen = ({
  defaultValues,
  isSubmitDisabled,
  isSubmitting,
  onLogoutPress,
  currentProfile,
  onSubmit,
  variant,
  serverError,
}: GameCategoryCreateScreenProps) => {
  return (
    <Layout
      onLogoutPress={onLogoutPress}
      currentProfile={currentProfile}
      title="Create Game Category"
      showBackButton
    >
      <ScrollView>
        <GameCategoryFormView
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
