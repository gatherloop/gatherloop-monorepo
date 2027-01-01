import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Paragraph, Spinner } from 'tamagui';
import { Field, FormErrorBanner, FormView, InputText } from '../base';
import { UserPasswordForm, userPasswordFormSchema } from '../../../../domain';

const userPasswordFormResolver = zodResolver(userPasswordFormSchema);

export type UserPasswordFormViewProps = {
  defaultValues: UserPasswordForm;
  onSubmit: (values: UserPasswordForm) => void;
  isSubmitDisabled: boolean;
  isSubmitting: boolean;
  serverError?: string;
};

export const UserPasswordFormView = (props: UserPasswordFormViewProps) => (
  <FormView
    variant={{ type: 'loaded' }}
    defaultValues={props.defaultValues}
    resolver={userPasswordFormResolver}
    onSubmit={props.onSubmit}
    loadingTitle="Fetching User..."
    errorTitle="Failed to Fetch User"
  >
    {(form) => (
      <>
        <FormErrorBanner message={props.serverError} />
        <Field name="password" label="New Password">
          <InputText secureTextEntry autoComplete="new-password" />
        </Field>
        <Paragraph size="$2" color="$gray10">
          The user is logged out within 10 minutes and logs in with the new
          password.
        </Paragraph>
        <Button
          disabled={props.isSubmitDisabled}
          onPress={form.handleSubmit(props.onSubmit)}
          theme="active"
          icon={props.isSubmitting ? <Spinner /> : undefined}
        >
          Reset Password
        </Button>
      </>
    )}
  </FormView>
);
