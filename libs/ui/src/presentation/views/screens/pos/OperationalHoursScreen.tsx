import { ScrollView } from 'tamagui';
import {
  Layout,
  OperationalHoursFormView,
  OperationalHoursFormViewProps,
} from '../../components';
import { Profile } from '../../../../domain';

export type OperationalHoursScreenProps = OperationalHoursFormViewProps & {
  formKey: number;
  onLogoutPress: () => void;
  currentProfile: Profile | null;
};

export const OperationalHoursScreen = ({
  formKey,
  onLogoutPress,
  currentProfile,
  ...formViewProps
}: OperationalHoursScreenProps) => (
  <Layout
    title="Operational Hours"
    onLogoutPress={onLogoutPress}
    currentProfile={currentProfile}
  >
    <ScrollView>
      <OperationalHoursFormView key={formKey} {...formViewProps} />
    </ScrollView>
  </Layout>
);
