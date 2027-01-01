import { Button } from 'tamagui';
import { Link } from 'solito/link';
import { Plus } from '@tamagui/lucide-icons';
import {
  Layout,
  RoleDeleteAlert,
  RoleList,
  RoleListProps,
} from '../../components';
import { Profile } from '../../../../domain';

export type RoleListScreenProps = {
  onLogoutPress: () => void;
  currentProfile: Profile | null;
  isDeleteModalOpen: boolean;
  isDeleteButtonDisabled: boolean;
  onDeleteCancel: () => void;
  onDeleteConfirm: () => void;
} & RoleListProps;

export const RoleListScreen = ({
  onLogoutPress,
  currentProfile,
  isDeleteModalOpen,
  isDeleteButtonDisabled,
  onDeleteCancel,
  onDeleteConfirm,
  ...roleListProps
}: RoleListScreenProps) => (
  <Layout
    title="Roles"
    onLogoutPress={onLogoutPress}
    currentProfile={currentProfile}
    rightActionItem={
      <Link href="/roles/create">
        <Button size="$3" icon={Plus} variant="outlined" disabled />
      </Link>
    }
  >
    <RoleList {...roleListProps} />
    <RoleDeleteAlert
      isOpen={isDeleteModalOpen}
      isButtonDisabled={isDeleteButtonDisabled}
      onCancel={onDeleteCancel}
      onConfirm={onDeleteConfirm}
    />
  </Layout>
);
