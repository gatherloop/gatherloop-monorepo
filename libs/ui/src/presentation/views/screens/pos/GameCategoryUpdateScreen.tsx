import { ScrollView } from 'tamagui';
import {
  GameCategoryFormView,
  GameCategoryFormViewProps,
  Layout,
} from '../../components';
import { GameCategoryForm, Profile } from '../../../../domain';

export type GameCategoryUpdateScreenProps = {
  onLogoutPress: () => void;
  currentProfile: Profile | null;
  defaultValues: GameCategoryForm;
  isSubmitDisabled: boolean;
  isSubmitting: boolean;
  onSubmit: (values: GameCategoryForm) => void;
  variant: GameCategoryFormViewProps['variant'];
  serverError?: string;
};

export const GameCategoryUpdateScreen = ({
  defaultValues,
  isSubmitDisabled,
  isSubmitting,
  onLogoutPress,
  currentProfile,
  onSubmit,
  variant,
  serverError,
}: GameCategoryUpdateScreenProps) => {
  return (
    <Layout
      onLogoutPress={onLogoutPress}
      currentProfile={currentProfile}
      title="Update Game Category"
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
