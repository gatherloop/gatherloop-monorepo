import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Spinner } from 'tamagui';
import { FormErrorBanner, FormVariant, FormView } from '../base';
import { UserForm, userFormSchema } from '../../../../domain';
import { UserFields, UserFieldsProps } from './UserFields';

const userFormResolver = zodResolver(userFormSchema);

export type UserUpdateFormViewProps = {
  variant: FormVariant;
  defaultValues: UserForm;
  onSubmit: (values: UserForm) => void;
  isSubmitDisabled: boolean;
  isSubmitting: boolean;
  serverError?: string;
} & UserFieldsProps;

export const UserUpdateFormView = (props: UserUpdateFormViewProps) => (
  <FormView
    variant={props.variant}
    defaultValues={props.defaultValues}
    resolver={userFormResolver}
    onSubmit={props.onSubmit}
    loadingTitle="Fetching User..."
    errorTitle="Failed to Fetch User"
  >
    {(form) => (
      <>
        <FormErrorBanner message={props.serverError} />
        <UserFields roleSelectOptions={props.roleSelectOptions} />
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
