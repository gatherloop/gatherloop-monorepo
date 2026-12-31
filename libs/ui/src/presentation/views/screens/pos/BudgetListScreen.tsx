import { Button } from 'tamagui';
import { Link } from 'solito/link';
import { Plus } from '@tamagui/lucide-icons';
import { Layout } from '../../components/base';
import { BudgetList, BudgetListItemProps, BudgetListProps } from '../../components';
import { Profile } from '../../../../domain';

export type BudgetListScreenProps = {
  onLogoutPress: () => void;
  currentProfile: Profile | null;
  onRetryButtonPress: () => void;
  onEditMenuPress?: (budget: BudgetListItemProps) => void;
  onItemPress?: (budget: BudgetListItemProps) => void;
  variant: BudgetListProps['variant'];
  isRevalidating?: boolean;
  onEmptyActionPress?: () => void;
};

export const BudgetListScreen = ({
  onLogoutPress,
  currentProfile,
  onRetryButtonPress,
  onEditMenuPress,
  onItemPress,
  variant,
  isRevalidating,
  onEmptyActionPress,
}: BudgetListScreenProps) => {
  return (
    <Layout
      title="Budgets"
      onLogoutPress={onLogoutPress}
      currentProfile={currentProfile}
      rightActionItem={
        onEmptyActionPress && (
          <Link href="/budgets/create">
            <Button size="$3" icon={Plus} variant="outlined" disabled />
          </Link>
        )
      }
    >
      <BudgetList
        onRetryButtonPress={onRetryButtonPress}
        variant={variant}
        isRevalidating={isRevalidating}
        onEditMenuPress={onEditMenuPress}
        onItemPress={onItemPress}
        onEmptyActionPress={onEmptyActionPress}
      />
    </Layout>
  );
};
