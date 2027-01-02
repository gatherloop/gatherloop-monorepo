import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash } from '@tamagui/lucide-icons';
import { Controller, useFormContext } from 'react-hook-form';
import {
  Button,
  Card,
  H5,
  Paragraph,
  Spinner,
  Switch,
  XStack,
  YStack,
} from 'tamagui';
import {
  OperationalHoursForm,
  operationalHoursFormSchema,
  OperationalStatus,
} from '../../../../domain';
import {
  Field,
  FieldArray,
  FieldWatch,
  FormErrorBanner,
  FormVariant,
  FormView,
  InputText,
  Select,
} from '../base';

const operationalHoursFormResolver = zodResolver(operationalHoursFormSchema);

const weekdayNames = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const timezoneItems = [
  { label: 'WIB - Jakarta (GMT+7)', value: 'Asia/Jakarta' },
  { label: 'WITA - Makassar (GMT+8)', value: 'Asia/Makassar' },
  { label: 'WIT - Jayapura (GMT+9)', value: 'Asia/Jayapura' },
];

const newSpecialDate = {
  date: '',
  note: '',
  isClosed: true,
  openTime: '00:00',
  closeTime: '24:00',
};

type DayHoursFieldsProps = {
  name: `weeklyHours.${number}` | `specialDates.${number}`;
  label: string;
  isReadOnly: boolean;
};

const OpenSwitch = ({ name, label, isReadOnly }: DayHoursFieldsProps) => {
  const { control } = useFormContext<OperationalHoursForm>();
  return (
    <Controller
      control={control}
      name={`${name}.isClosed`}
      render={({ field }) => (
        <XStack gap="$2" alignItems="center">
          <Paragraph color={field.value ? '$red10' : '$green10'}>
            {field.value ? 'Closed' : 'Open'}
          </Paragraph>
          <Switch
            size="$3"
            disabled={isReadOnly}
            accessibilityLabel={`${label} open`}
            checked={!field.value}
            onCheckedChange={(isOpen) => field.onChange(!isOpen)}
            // @ts-expect-error type is a valid HTML attribute on the underlying button
            type="button"
          >
            <Switch.Thumb animation="quicker" />
          </Switch>
        </XStack>
      )}
    />
  );
};

const TimeFields = ({ name, label, isReadOnly }: DayHoursFieldsProps) => {
  const { control } = useFormContext<OperationalHoursForm>();
  return (
    <FieldWatch control={control} name={[`${name}.isClosed`]}>
      {([isClosed]) =>
        isClosed ? null : (
          <XStack gap="$3">
            <Field
              name={`${name}.openTime`}
              label="Opens"
              accessibilityLabel={`${label} opens`}
              flex={1}
              gap="$1"
            >
              <InputText
                placeholder="09:00"
                maxLength={5}
                disabled={isReadOnly}
                accessibilityLabel={`${label} opens`}
              />
            </Field>
            <Field
              name={`${name}.closeTime`}
              label="Closes"
              accessibilityLabel={`${label} closes`}
              flex={1}
              gap="$1"
            >
              <InputText
                placeholder="22:00"
                maxLength={5}
                disabled={isReadOnly}
                accessibilityLabel={`${label} closes`}
              />
            </Field>
          </XStack>
        )
      }
    </FieldWatch>
  );
};

const CurrentStatus = ({ status }: { status: OperationalStatus }) => (
  <Card bordered padding="$3" gap="$1">
    <H5>{status.isOpen ? 'Currently open' : 'Currently closed'}</H5>
    <Paragraph color="$gray10">
      {`Cafe time: ${status.currentDate} ${status.currentTime}`}
    </Paragraph>
    {status.nextOpening && (
      <Paragraph color="$gray10">
        {`Opens again: ${status.nextOpening.date} ${status.nextOpening.time}`}
      </Paragraph>
    )}
    <Paragraph color="$gray10">
      While closed, guests can browse the menu and fill a cart in the order app,
      but cannot pay.
    </Paragraph>
  </Card>
);

export type OperationalHoursFormViewProps = {
  variant: FormVariant;
  defaultValues: OperationalHoursForm;
  status: OperationalStatus | null;
  onSubmit?: (values: OperationalHoursForm) => void;
  isSubmitDisabled: boolean;
  isSubmitting: boolean;
  serverError?: string;
};

export const OperationalHoursFormView = ({
  variant,
  defaultValues,
  status,
  onSubmit,
  isSubmitDisabled,
  isSubmitting,
  serverError,
}: OperationalHoursFormViewProps) => {
  const isReadOnly = !onSubmit;

  return (
    <FormView
      variant={variant}
      defaultValues={defaultValues}
      resolver={operationalHoursFormResolver}
      onSubmit={(values) => onSubmit?.(values)}
      loadingTitle="Fetching Operational Hours..."
      errorTitle="Failed to Fetch Operational Hours"
    >
      {(form) => (
        <>
          <FormErrorBanner message={serverError} />
          {status && <CurrentStatus status={status} />}

          <Field name="timezone" label="Timezone" gap="$1">
            <Select
              items={timezoneItems}
              disabled={isReadOnly}
              accessibilityLabel="Timezone"
            />
            <Paragraph color="$gray10">
              All opening and closing times below are in this timezone.
            </Paragraph>
          </Field>

          <YStack gap="$1">
            <H5>Weekly hours</H5>
            <Paragraph color="$gray10">
              Use 24-hour times. To stay open until midnight, close at 24:00.
            </Paragraph>
          </YStack>
          {defaultValues.weeklyHours.map(({ weekday }, index) => (
            <Card key={weekday} bordered padding="$3" gap="$2">
              <XStack justifyContent="space-between" alignItems="center">
                <H5>{weekdayNames[weekday]}</H5>
                <OpenSwitch
                  name={`weeklyHours.${index}`}
                  label={weekdayNames[weekday]}
                  isReadOnly={isReadOnly}
                />
              </XStack>
              <TimeFields
                name={`weeklyHours.${index}`}
                label={weekdayNames[weekday]}
                isReadOnly={isReadOnly}
              />
            </Card>
          ))}

          <FieldArray
            control={form.control}
            name="specialDates"
            keyName="rowKey"
          >
            {({ fields, append, remove }) => (
              <YStack gap="$3">
                <YStack gap="$1">
                  <H5>Special dates</H5>
                  <Paragraph color="$gray10">
                    These replace the weekly hours on that date. Past dates are
                    removed when you save.
                  </Paragraph>
                </YStack>
                {fields.map((field, index) => {
                  const label = `Special date ${index + 1}`;
                  return (
                    <Card key={field.rowKey} bordered padding="$3" gap="$2">
                      <XStack
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <H5>{label}</H5>
                        <OpenSwitch
                          name={`specialDates.${index}`}
                          label={label}
                          isReadOnly={isReadOnly}
                        />
                      </XStack>
                      <XStack gap="$3" flexWrap="wrap">
                        <Field
                          name={`specialDates.${index}.date`}
                          label="Date"
                          accessibilityLabel={`${label} date`}
                          flex={1}
                          minWidth={150}
                          gap="$1"
                        >
                          <InputText
                            placeholder="YYYY-MM-DD"
                            maxLength={10}
                            disabled={isReadOnly}
                            accessibilityLabel={`${label} date`}
                          />
                        </Field>
                        <Field
                          name={`specialDates.${index}.note`}
                          label="Note (optional)"
                          accessibilityLabel={`${label} note`}
                          flex={2}
                          minWidth={150}
                          gap="$1"
                        >
                          <InputText
                            maxLength={255}
                            disabled={isReadOnly}
                            accessibilityLabel={`${label} note`}
                          />
                        </Field>
                      </XStack>
                      <TimeFields
                        name={`specialDates.${index}`}
                        label={label}
                        isReadOnly={isReadOnly}
                      />
                      {!isReadOnly && (
                        <Button
                          icon={Trash}
                          theme="red"
                          alignSelf="flex-start"
                          onPress={() => remove(index)}
                          accessibilityLabel={`Remove ${label.toLowerCase()}`}
                        >
                          Remove
                        </Button>
                      )}
                    </Card>
                  );
                })}
                {!isReadOnly && (
                  <Button
                    icon={Plus}
                    variant="outlined"
                    onPress={() => append(newSpecialDate)}
                  >
                    Add special date
                  </Button>
                )}
              </YStack>
            )}
          </FieldArray>

          {onSubmit && (
            <Button
              disabled={isSubmitDisabled}
              onPress={form.handleSubmit(onSubmit)}
              theme="blue"
              icon={isSubmitting ? <Spinner /> : undefined}
            >
              Save
            </Button>
          )}
        </>
      )}
    </FormView>
  );
};
