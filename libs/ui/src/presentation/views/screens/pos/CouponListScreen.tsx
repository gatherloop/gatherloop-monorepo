import { Button } from 'tamagui';
import { Link } from 'solito/link';
import { Plus } from '@tamagui/lucide-icons';
import { CouponDeleteAlert, CouponList, Layout } from '../../components';
import type { CouponListProps } from '../../components';
import { Coupon, Profile } from '../../../../domain';

export type CouponListScreenProps = {
  onLogoutPress: () => void;
  currentProfile: Profile | null;
  onEditMenuPress?: (coupon: Coupon) => void;
  onDeleteMenuPress?: (coupon: Coupon) => void;
  onItemPress?: (coupon: Coupon) => void;
  onRetryButtonPress: () => void;
  variant: CouponListProps['variant'];
  isRevalidating?: boolean;
  isDeleteModalOpen: boolean;
  isDeleteButtonDisabled: boolean;
  onDeleteCancel: () => void;
  onDeleteConfirm: () => void;
  onEmptyActionPress?: () => void;
};

export const CouponListScreen = ({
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
}: CouponListScreenProps) => {
  return (
    <Layout
      onLogoutPress={onLogoutPress}
      currentProfile={currentProfile}
      title="Coupons"
      rightActionItem={
        onEmptyActionPress && (
          <Link href="/coupons/create">
            <Button size="$3" icon={Plus} variant="outlined" disabled />
          </Link>
        )
      }
    >
      <CouponList
        onRetryButtonPress={onRetryButtonPress}
        onDeleteMenuPress={onDeleteMenuPress}
        onEditMenuPress={onEditMenuPress}
        onItemPress={onItemPress}
        variant={variant}
        isRevalidating={isRevalidating}
        onEmptyActionPress={onEmptyActionPress}
      />
      <CouponDeleteAlert
        isOpen={isDeleteModalOpen}
        onCancel={onDeleteCancel}
        onConfirm={onDeleteConfirm}
        isButtonDisabled={isDeleteButtonDisabled}
      />
    </Layout>
  );
};
