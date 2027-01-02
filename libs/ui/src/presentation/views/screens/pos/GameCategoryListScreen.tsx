import { Button } from 'tamagui';
import { Link } from 'solito/link';
import { Plus } from '@tamagui/lucide-icons';
import {
  GameCategoryDeleteAlert,
  GameCategoryList,
  Layout,
  GameCategoryListProps,
} from '../../components';
import { GameCategory, Profile } from '../../../../domain';

export type GameCategoryListScreenProps = {
  onLogoutPress: () => void;
  currentProfile: Profile | null;
  onEditMenuPress?: (gameCategory: GameCategory) => void;
  onDeleteMenuPress?: (gameCategory: GameCategory) => void;
  onItemPress?: (gameCategory: GameCategory) => void;
  onRetryButtonPress: () => void;
  variant: GameCategoryListProps['variant'];
  isRevalidating?: boolean;
  isDeleteButtonDisabled: boolean;
  isDeleteModalOpen: boolean;
  onDeleteCancel: () => void;
  onDeleteConfirm: () => void;
  onEmptyActionPress?: () => void;
};

export const GameCategoryListScreen = ({
  onLogoutPress,
  currentProfile,
  onEditMenuPress,
  onDeleteMenuPress,
  onItemPress,
  onRetryButtonPress,
  variant,
  isRevalidating,
  isDeleteButtonDisabled,
  isDeleteModalOpen,
  onDeleteCancel,
  onDeleteConfirm,
  onEmptyActionPress,
}: GameCategoryListScreenProps) => {
  return (
    <Layout
      onLogoutPress={onLogoutPress}
      currentProfile={currentProfile}
      title="Game Categories"
      rightActionItem={
        onEmptyActionPress && (
          <Link href="/game-categories/create">
            <Button size="$3" icon={Plus} variant="outlined" disabled />
          </Link>
        )
      }
    >
      <GameCategoryList
        onRetryButtonPress={onRetryButtonPress}
        variant={variant}
        isRevalidating={isRevalidating}
        onEditMenuPress={onEditMenuPress}
        onDeleteMenuPress={onDeleteMenuPress}
        onItemPress={onItemPress}
        onEmptyActionPress={onEmptyActionPress}
      />
      <GameCategoryDeleteAlert
        isOpen={isDeleteModalOpen}
        isButtonDisabled={isDeleteButtonDisabled}
        onCancel={onDeleteCancel}
        onConfirm={onDeleteConfirm}
      />
    </Layout>
  );
};
