import { Button } from 'tamagui';
import { Link } from 'solito/link';
import { Plus } from '@tamagui/lucide-icons';
import {
  GameDeleteAlert,
  GameList,
  GameListProps,
  Layout,
} from '../../components';
import { Profile } from '../../../../domain';

export type GameListScreenProps = {
  onLogoutPress: () => void;
  currentProfile: Profile | null;
  isDeleteModalOpen: boolean;
  isDeleteButtonDisabled: boolean;
  onDeleteCancel: () => void;
  onDeleteConfirm: () => void;
} & GameListProps;

export const GameListScreen = ({
  onLogoutPress,
  currentProfile,
  isDeleteModalOpen,
  isDeleteButtonDisabled,
  onDeleteCancel,
  onDeleteConfirm,
  ...gameListProps
}: GameListScreenProps) => (
  <Layout
    title="Games"
    onLogoutPress={onLogoutPress}
    currentProfile={currentProfile}
    rightActionItem={
      gameListProps.onEmptyActionPress && (
        <Link href="/games/create">
          <Button size="$3" icon={Plus} variant="outlined" disabled />
        </Link>
      )
    }
  >
    <GameList {...gameListProps} />
    <GameDeleteAlert
      isOpen={isDeleteModalOpen}
      isButtonDisabled={isDeleteButtonDisabled}
      onCancel={onDeleteCancel}
      onConfirm={onDeleteConfirm}
    />
  </Layout>
);
