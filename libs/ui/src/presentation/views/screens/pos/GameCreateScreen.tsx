import { ScrollView } from 'tamagui';
import { Layout, GameFormView, GameFormViewProps } from '../../components';
import { Profile } from '../../../../domain';

export type GameCreateScreenProps = {
  onLogoutPress: () => void;
  currentProfile: Profile | null;
} & GameFormViewProps;

export const GameCreateScreen = ({
  onLogoutPress,
  currentProfile,
  ...formProps
}: GameCreateScreenProps) => (
  <Layout
    title="Create Game"
    showBackButton
    onLogoutPress={onLogoutPress}
    currentProfile={currentProfile}
  >
    <ScrollView>
      <GameFormView {...formProps} />
    </ScrollView>
  </Layout>
);
