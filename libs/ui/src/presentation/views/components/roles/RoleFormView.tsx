import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Paragraph, Spinner, YStack } from 'tamagui';
import {
  Field,
  FormErrorBanner,
  InputText,
  FormView,
  FormVariant,
} from '../base';
import { RoleForm, roleFormSchema } from '../../../../domain';
import { RolePermissionsField } from './RolePermissionsField';

const roleFormResolver = zodResolver(roleFormSchema);

export type RoleFormViewProps = {
  variant: FormVariant;
  defaultValues: RoleForm;
  onSubmit: (values: RoleForm) => void;
  isSubmitDisabled: boolean;
  isSubmitting: boolean;
  serverError?: string;
};

export const RoleFormView = (props: RoleFormViewProps) => (
  <FormView
    variant={props.variant}
    defaultValues={props.defaultValues}
    resolver={roleFormResolver}
    onSubmit={props.onSubmit}
    loadingTitle="Fetching Role..."
    errorTitle="Failed to Fetch Role"
  >
    {(form) => (
      <>
        <FormErrorBanner message={props.serverError} />
        <Field name="name" label="Name">
          <InputText />
        </Field>
        <YStack gap="$3">
          <YStack>
            <Paragraph>Access</Paragraph>
            <Paragraph size="$2" color="$gray10">
              Changes reach users with this role within 10 minutes.
            </Paragraph>
          </YStack>
          <RolePermissionsField />
        </YStack>
        <Button
          disabled={props.isSubmitDisabled}
          onPress={form.handleSubmit(props.onSubmit)}
          theme="blue"
          icon={props.isSubmitting ? <Spinner /> : undefined}
        >
          Submit
        </Button>
      </>
    )}
  </FormView>
);
