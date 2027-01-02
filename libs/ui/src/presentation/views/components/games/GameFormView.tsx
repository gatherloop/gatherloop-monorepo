import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Paragraph, Spinner, XStack } from 'tamagui';
import {
  Field,
  FormErrorBanner,
  FormVariant,
  FormView,
  InputNumber,
  InputText,
  Select,
  Textarea,
} from '../base';
import { GameForm, gameFormSchema } from '../../../../domain';

const gameFormResolver = zodResolver(gameFormSchema);

export type GameFormViewProps = {
  variant: FormVariant;
  defaultValues: GameForm;
  categorySelectOptions: { label: string; value: number }[];
  onSubmit: (values: GameForm) => void;
  isSubmitDisabled: boolean;
  isSubmitting: boolean;
  serverError?: string;
};

export const GameFormView = (props: GameFormViewProps) => (
  <FormView
    variant={props.variant}
    defaultValues={props.defaultValues}
    resolver={gameFormResolver}
    onSubmit={props.onSubmit}
    loadingTitle="Fetching Game..."
    errorTitle="Failed to Fetch Game"
  >
    {(form) => (
      <>
        <FormErrorBanner message={props.serverError} />
        <Field name="title" label="Title">
          <InputText />
        </Field>
        <Field name="categoryId" label="Category">
          <Select items={props.categorySelectOptions} />
        </Field>
        {props.categorySelectOptions.length === 0 && (
          <Paragraph size="$2" color="$gray10">
            There are no game categories yet. Create one first.
          </Paragraph>
        )}
        <Field name="description" label="Description">
          <Textarea rows={4} />
        </Field>
        <Field name="imageUrl" label="Image URL (optional)">
          <InputText inputMode="url" autoCapitalize="none" />
        </Field>
        <XStack gap="$3" flexWrap="wrap">
          <Field name="minPlayers" label="Min Players" flex={1} minWidth={150}>
            <InputNumber min={0} />
          </Field>
          <Field name="maxPlayers" label="Max Players" flex={1} minWidth={150}>
            <InputNumber min={0} />
          </Field>
        </XStack>
        <XStack gap="$3" flexWrap="wrap">
          <Field
            name="minPlayingMinutes"
            label="Min Playing Time (minutes)"
            flex={1}
            minWidth={150}
          >
            <InputNumber min={0} step={5} />
          </Field>
          <Field
            name="maxPlayingMinutes"
            label="Max Playing Time (minutes)"
            flex={1}
            minWidth={150}
          >
            <InputNumber min={0} step={5} />
          </Field>
        </XStack>
        <XStack gap="$3" flexWrap="wrap">
          <Field name="minAge" label="Min Age" flex={1} minWidth={150}>
            <InputNumber min={0} />
          </Field>
          <Field
            name="complexity"
            label="Complexity (1 to 5)"
            flex={1}
            minWidth={150}
          >
            <InputText inputMode="decimal" keyboardType="decimal-pad" />
          </Field>
        </XStack>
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
