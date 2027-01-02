import { ScrollView } from 'tamagui';
import { Layout, GameFormView, GameFormViewProps } from '../../components';
import { Profile } from '../../../../domain';

export type GameUpdateScreenProps = {
  onLogoutPress: () => void;
  currentProfile: Profile | null;
} & GameFormViewProps;

export const GameUpdateScreen = ({
  onLogoutPress,
  currentProfile,
  ...formProps
}: GameUpdateScreenProps) => (
  <Layout
    title="Update Game"
    showBackButton
    onLogoutPress={onLogoutPress}
    currentProfile={currentProfile}
  >
    <ScrollView>
      <GameFormView {...formProps} />
    </ScrollView>
  </Layout>
);
