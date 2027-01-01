import { Layout, NoAccessView } from '../../components';
import { Profile } from '../../../../domain';

export type NoAccessScreenProps = {
  onLogoutPress: () => void;
  currentProfile: Profile | null;
};

export const NoAccessScreen = (props: NoAccessScreenProps) => (
  <Layout
    title="No Access"
    onLogoutPress={props.onLogoutPress}
    currentProfile={props.currentProfile}
  >
    <NoAccessView />
  </Layout>
);
