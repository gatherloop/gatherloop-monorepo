import { ScrollView } from 'tamagui';
import {
  ExpenseFormView,
  ExpenseFormViewProps,
  Layout,
} from '../../components';
import { ExpenseForm, Profile } from '../../../../domain';

export type ExpenseUpdateScreenProps = {
  onLogoutPress: () => void;
  currentProfile: Profile | null;
  defaultValues: ExpenseForm;
  isSubmitDisabled: boolean;
  isSubmitting: boolean;
  onSubmit: (values: ExpenseForm) => void;
  budgetSelectOptions: { label: string; value: number }[];
  walletSelectOptions: { label: string; value: number }[];
  variant: ExpenseFormViewProps['variant'];
  serverError?: string;
};

export const ExpenseUpdateScreen = ({
  defaultValues,
  isSubmitDisabled,
  isSubmitting,
  onLogoutPress,
  currentProfile,
  onSubmit,
  budgetSelectOptions,
  walletSelectOptions,
  variant,
  serverError,
}: ExpenseUpdateScreenProps) => {
  return (
    <Layout
      onLogoutPress={onLogoutPress}
      currentProfile={currentProfile}
      title="Update Expense"
      showBackButton
    >
      <ScrollView>
        <ExpenseFormView
          defaultValues={defaultValues}
          isSubmitDisabled={isSubmitDisabled}
          isSubmitting={isSubmitting}
          onSubmit={onSubmit}
          budgetSelectOptions={budgetSelectOptions}
          walletSelectOptions={walletSelectOptions}
          variant={variant}
          serverError={serverError}
        />
      </ScrollView>
    </Layout>
  );
};
