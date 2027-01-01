import { Button } from 'tamagui';
import { Link } from 'solito/link';
import { Plus } from '@tamagui/lucide-icons';
import { TicketDeleteAlert, TicketList, Layout } from '../../components';
import type { TicketListProps } from '../../components';
import { Ticket, Profile } from '../../../../domain';

export type TicketListScreenProps = {
  onLogoutPress: () => void;
  currentProfile: Profile | null;
  onEditMenuPress?: (ticket: Ticket) => void;
  onDeleteMenuPress?: (ticket: Ticket) => void;
  onItemPress?: (ticket: Ticket) => void;
  onRetryButtonPress: () => void;
  variant: TicketListProps['variant'];
  isRevalidating?: boolean;
  isDeleteModalOpen: boolean;
  isDeleteButtonDisabled: boolean;
  onDeleteCancel: () => void;
  onDeleteConfirm: () => void;
  onEmptyActionPress?: () => void;
};

export const TicketListScreen = ({
  onLogoutPress,
  currentProfile,
  onEditMenuPress,
  onDeleteMenuPress,
  onItemPress,
  onRetryButtonPress,
  variant,
  isRevalidating,
  isDeleteModalOpen,
  isDeleteButtonDisabled,
  onDeleteCancel,
  onDeleteConfirm,
  onEmptyActionPress,
}: TicketListScreenProps) => {
  return (
    <Layout
      onLogoutPress={onLogoutPress}
      currentProfile={currentProfile}
      title="Tickets"
      rightActionItem={
        onEmptyActionPress && (
          <Link href="/tickets/create">
            <Button size="$3" icon={Plus} variant="outlined" disabled />
          </Link>
        )
      }
    >
      <TicketList
        onRetryButtonPress={onRetryButtonPress}
        onDeleteMenuPress={onDeleteMenuPress}
        onEditMenuPress={onEditMenuPress}
        onItemPress={onItemPress}
        variant={variant}
        isRevalidating={isRevalidating}
        onEmptyActionPress={onEmptyActionPress}
      />
      <TicketDeleteAlert
        isOpen={isDeleteModalOpen}
        onCancel={onDeleteCancel}
        onConfirm={onDeleteConfirm}
        isButtonDisabled={isDeleteButtonDisabled}
      />
    </Layout>
  );
};
