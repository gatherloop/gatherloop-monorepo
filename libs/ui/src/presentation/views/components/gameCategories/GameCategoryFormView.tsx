import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Spinner } from 'tamagui';
import {
  Field,
  FormErrorBanner,
  InputText,
  FormView,
  FormVariant,
} from '../base';
import { GameCategoryForm, gameCategoryFormSchema } from '../../../../domain';

const gameCategoryFormResolver = zodResolver(gameCategoryFormSchema);

export type GameCategoryFormViewProps = {
  variant: FormVariant;
  defaultValues: GameCategoryForm;
  onSubmit: (values: GameCategoryForm) => void;
  isSubmitDisabled: boolean;
  isSubmitting: boolean;
  serverError?: string;
};

export const GameCategoryFormView = (props: GameCategoryFormViewProps) => (
  <FormView
    variant={props.variant}
    defaultValues={props.defaultValues}
    resolver={gameCategoryFormResolver}
    onSubmit={props.onSubmit}
    loadingTitle="Fetching Game Category..."
    errorTitle="Failed to Fetch Game Category"
  >
    {(form) => (
      <>
        <FormErrorBanner message={props.serverError} />
        <Field name="name" label="Name">
          <InputText />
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
