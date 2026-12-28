import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Spinner } from 'tamagui';
import { Field, FormErrorBanner, InputText, FormView, FormVariant } from '../base';
import { ProfileForm, profileFormSchema } from '../../../../domain';

const profileFormResolver = zodResolver(profileFormSchema);

export type ProfileFormViewProps = {
  variant: FormVariant;
  defaultValues: ProfileForm;
  onSubmit: (values: ProfileForm) => void;
  isSubmitDisabled: boolean;
  isSubmitting: boolean;
  serverError?: string;
};

export const ProfileFormView = (props: ProfileFormViewProps) => (
  <FormView
    variant={props.variant}
    defaultValues={props.defaultValues}
    resolver={profileFormResolver}
    onSubmit={props.onSubmit}
    loadingTitle="Fetching Profile..."
    errorTitle="Failed to Fetch Profile"
  >
    {(form) => (
      <>
        <FormErrorBanner message={props.serverError} />
        <Field name="username" label="Username">
          <InputText />
        </Field>
        <Field name="name" label="Name">
          <InputText />
        </Field>

        <Button
          disabled={props.isSubmitDisabled}
          onPress={form.handleSubmit(props.onSubmit)}
          theme="blue"
          icon={props.isSubmitting ? <Spinner /> : undefined}
        >
          Save
        </Button>
      </>
    )}
  </FormView>
);
