import { Button } from 'tamagui';
import { Link } from 'solito/link';
import { Plus } from '@tamagui/lucide-icons';
import {
  Layout,
  UserDeactivateAlert,
  UserList,
  UserListProps,
} from '../../components';
import { Profile } from '../../../../domain';

export type UserListScreenProps = {
  onLogoutPress: () => void;
  currentProfile: Profile | null;
  isDeactivateModalOpen: boolean;
  isDeactivateButtonDisabled: boolean;
  deactivatedUserName: string;
  onDeactivateCancel: () => void;
  onDeactivateConfirm: () => void;
} & UserListProps;

export const UserListScreen = ({
  onLogoutPress,
  currentProfile,
  isDeactivateModalOpen,
  isDeactivateButtonDisabled,
  deactivatedUserName,
  onDeactivateCancel,
  onDeactivateConfirm,
  ...userListProps
}: UserListScreenProps) => (
  <Layout
    title="Users"
    onLogoutPress={onLogoutPress}
    currentProfile={currentProfile}
    rightActionItem={
      <Link href="/users/create">
        <Button size="$3" icon={Plus} variant="outlined" disabled />
      </Link>
    }
  >
    <UserList {...userListProps} />
    <UserDeactivateAlert
      userName={deactivatedUserName}
      isOpen={isDeactivateModalOpen}
      isButtonDisabled={isDeactivateButtonDisabled}
      onCancel={onDeactivateCancel}
      onConfirm={onDeactivateConfirm}
    />
  </Layout>
);
