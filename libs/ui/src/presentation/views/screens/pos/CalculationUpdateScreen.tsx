import { ScrollView } from 'tamagui';
import {
  CalculationFormView,
  CalculationFormViewProps,
  Layout,
} from '../../components';
import { CalculationForm, Profile } from '../../../../domain';

export type CalculationUpdateScreenProps = {
  onLogoutPress: () => void;
  currentProfile: Profile | null;
  defaultValues: CalculationForm;
  getTotalWallet: (totalWallet: number, walletId: number) => number;
  isSubmitDisabled: boolean;
  isSubmitting: boolean;
  onSubmit: (values: CalculationForm) => void;
  variant: CalculationFormViewProps['variant'];
  walletSelectOptions: {
    label: string;
    value: number;
  }[];
  serverError?: string;
};

export const CalculationUpdateScreen = ({
  onLogoutPress,
  currentProfile,
  defaultValues,
  getTotalWallet,
  isSubmitDisabled,
  isSubmitting,
  onSubmit,
  variant,
  walletSelectOptions,
  serverError,
}: CalculationUpdateScreenProps) => {
  return (
    <Layout
      onLogoutPress={onLogoutPress}
      currentProfile={currentProfile}
      title="Update Calculation"
      showBackButton
    >
      <ScrollView>
        <CalculationFormView
          defaultValues={defaultValues}
          getTotalWallet={getTotalWallet}
          isSubmitDisabled={isSubmitDisabled}
          isSubmitting={isSubmitting}
          onSubmit={onSubmit}
          variant={variant}
          walletSelectOptions={walletSelectOptions}
          serverError={serverError}
        />
      </ScrollView>
    </Layout>
  );
};
