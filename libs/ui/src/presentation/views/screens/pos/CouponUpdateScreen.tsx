import { ScrollView } from 'tamagui';
import {
  CouponFormView,
  CouponFormViewProps,
  Layout,
} from '../../components';
import { CouponForm, Profile } from '../../../../domain';

export type CouponUpdateScreenProps = {
  onLogoutPress: () => void;
  currentProfile: Profile | null;
  defaultValues: CouponForm;
  isSubmitDisabled: boolean;
  isSubmitting: boolean;
  onSubmit: (values: CouponForm) => void;
  variant: CouponFormViewProps['variant'];
  serverError?: string;
};

export const CouponUpdateScreen = ({
  defaultValues,
  isSubmitDisabled,
  isSubmitting,
  onLogoutPress,
  currentProfile,
  onSubmit,
  variant,
  serverError,
}: CouponUpdateScreenProps) => {
  return (
    <Layout
      onLogoutPress={onLogoutPress}
      currentProfile={currentProfile}
      title="Update Coupon"
      showBackButton
    >
      <ScrollView>
        <CouponFormView
          defaultValues={defaultValues}
          isSubmitDisabled={isSubmitDisabled}
          isSubmitting={isSubmitting}
          onSubmit={onSubmit}
          variant={variant}
          serverError={serverError}
        />
      </ScrollView>
    </Layout>
  );
};
