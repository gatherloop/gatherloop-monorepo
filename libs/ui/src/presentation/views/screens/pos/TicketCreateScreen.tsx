import { ScrollView } from 'tamagui';
import {
  TicketFormView,
  TicketFormViewProps,
  Layout,
} from '../../components';
import { TicketForm, Profile } from '../../../../domain';

export type TicketCreateScreenProps = {
  onLogoutPress: () => void;
  currentProfile: Profile | null;
  defaultValues: TicketForm;
  isSubmitDisabled: boolean;
  isSubmitting: boolean;
  onSubmit: (values: TicketForm) => void;
  variant: TicketFormViewProps['variant'];
  serverError?: string;
};

export const TicketCreateScreen = ({
  defaultValues,
  isSubmitDisabled,
  isSubmitting,
  onLogoutPress,
  currentProfile,
  onSubmit,
  variant,
  serverError,
}: TicketCreateScreenProps) => {
  return (
    <Layout
      onLogoutPress={onLogoutPress}
      currentProfile={currentProfile}
      title="Create Ticket"
      showBackButton
    >
      <ScrollView>
        <TicketFormView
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
