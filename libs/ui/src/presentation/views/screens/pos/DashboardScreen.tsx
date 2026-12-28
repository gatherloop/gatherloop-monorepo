import { ReactNode } from 'react';
import { ScrollView, YStack } from 'tamagui';
import { Layout } from '../../components';
import { Profile } from '../../../../domain';

export type DashboardScreenProps = {
  onLogoutPress: () => void;
  currentProfile: Profile | null;
  children: ReactNode;
};

export const DashboardScreen = ({
  onLogoutPress,
  currentProfile,
  children,
}: DashboardScreenProps) => {
  return (
    <Layout
      onLogoutPress={onLogoutPress}
      currentProfile={currentProfile}
      title="Dashboard"
    >
      <ScrollView>
        <YStack gap="$5">{children}</YStack>
      </ScrollView>
    </Layout>
  );
};
