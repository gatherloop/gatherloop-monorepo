import { ScrollView } from 'tamagui';
import {
  Layout,
  UserCreateFormView,
  UserCreateFormViewProps,
} from '../../components';
import { Profile } from '../../../../domain';

export type UserCreateScreenProps = {
  onLogoutPress: () => void;
  currentProfile: Profile | null;
} & UserCreateFormViewProps;

export const UserCreateScreen = ({
  onLogoutPress,
  currentProfile,
  ...formProps
}: UserCreateScreenProps) => (
  <Layout
    title="Create User"
    showBackButton
    onLogoutPress={onLogoutPress}
    currentProfile={currentProfile}
  >
    <ScrollView>
      <UserCreateFormView {...formProps} />
    </ScrollView>
  </Layout>
);
