import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Spinner } from 'tamagui';
import {
  Field,
  FormErrorBanner,
  FormVariant,
  FormView,
  InputText,
} from '../base';
import { UserCreateForm, userCreateFormSchema } from '../../../../domain';
import { UserFields, UserFieldsProps } from './UserFields';

const userCreateFormResolver = zodResolver(userCreateFormSchema);

export type UserCreateFormViewProps = {
  variant: FormVariant;
  defaultValues: UserCreateForm;
  onSubmit: (values: UserCreateForm) => void;
  isSubmitDisabled: boolean;
  isSubmitting: boolean;
  serverError?: string;
} & UserFieldsProps;

export const UserCreateFormView = (props: UserCreateFormViewProps) => (
  <FormView
    variant={props.variant}
    defaultValues={props.defaultValues}
    resolver={userCreateFormResolver}
    onSubmit={props.onSubmit}
    loadingTitle="Fetching Roles..."
    errorTitle="Failed to Fetch Roles"
  >
    {(form) => (
      <>
        <FormErrorBanner message={props.serverError} />
        <UserFields roleSelectOptions={props.roleSelectOptions} />
        <Field name="password" label="Password">
          <InputText secureTextEntry autoComplete="new-password" />
        </Field>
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
