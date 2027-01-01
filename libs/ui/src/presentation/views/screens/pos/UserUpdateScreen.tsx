import { H4, ScrollView, Separator, YStack } from 'tamagui';
import {
  Layout,
  UserPasswordFormView,
  UserPasswordFormViewProps,
  UserUpdateFormView,
  UserUpdateFormViewProps,
} from '../../components';
import { Profile } from '../../../../domain';

export type UserUpdateScreenProps = {
  onLogoutPress: () => void;
  currentProfile: Profile | null;
  userForm: UserUpdateFormViewProps;
  passwordForm: UserPasswordFormViewProps;
};

export const UserUpdateScreen = ({
  onLogoutPress,
  currentProfile,
  userForm,
  passwordForm,
}: UserUpdateScreenProps) => (
  <Layout
    title="Update User"
    showBackButton
    onLogoutPress={onLogoutPress}
    currentProfile={currentProfile}
  >
    <ScrollView>
      <YStack gap="$5">
        <UserUpdateFormView {...userForm} />
        {userForm.variant.type === 'loaded' && (
          <>
            <Separator />
            <YStack gap="$3">
              <H4>Reset Password</H4>
              <UserPasswordFormView {...passwordForm} />
            </YStack>
          </>
        )}
      </YStack>
    </ScrollView>
  </Layout>
);
