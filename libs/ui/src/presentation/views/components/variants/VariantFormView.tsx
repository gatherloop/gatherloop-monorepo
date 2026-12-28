import { zodResolver } from '@hookform/resolvers/zod';
import {
  Field,
  InputText,
  InputNumber,
  Select,
  FieldWatch,
  FormErrorBanner,
  MarkdownEditor,
  Tabs,
  FieldArray,
  ErrorMessage,
  FormView,
  FormVariant,
} from '../base';
import {
  Button,
  Card,
  H3,
  H4,
  Paragraph,
  SizableText,
  Spinner,
  XStack,
  YStack,
} from 'tamagui';
import { Check, Plus, Trash } from '@tamagui/lucide-icons';
import {
  MaterialAmountFieldArray,
  MaterialAmountFieldArrayProps,
} from '../materials';
import {
  Product,
  Tag,
  VariantForm,
  getEffectiveMaterials,
  getFoodCost,
  variantFormSchema,
} from '../../../../domain';
import { VariantInheritedMaterials } from './VariantInheritedMaterials';

const variantFormResolver = zodResolver(variantFormSchema, {}, { raw: true });

export type VariantFormViewProps = {
  variant: FormVariant;
  defaultValues: VariantForm;
  onSubmit: (values: VariantForm) => void;
  product: Product | null;
  tags: Tag[];
  isSubmitDisabled: boolean;
  isSubmitting: boolean;
  MaterialList: MaterialAmountFieldArrayProps['MaterialList'];
  serverError?: string;
};

export const VariantFormView = (props: VariantFormViewProps) => {
  const isRental = props.product?.saleType === 'rental';
  const productMaterials = props.product?.materials ?? [];
  const getVariantFoodCost = (materials: VariantForm['materials']) =>
    getFoodCost(getEffectiveMaterials(productMaterials, materials));

  return (
    <FormView
      variant={props.variant}
      defaultValues={props.defaultValues}
      resolver={variantFormResolver}
      onSubmit={props.onSubmit}
      loadingTitle="Fetching Variant..."
      errorTitle="Failed to Fetch Variant"
    >
      {(form) => {
        return (
          <>
            <FormErrorBanner message={props.serverError} />
            <Card>
              <Card.Header>
                <XStack gap="$3" $sm={{ flexDirection: 'column' }}>
                  <Field name="name" label="Name" flex={1}>
                    <InputText />
                  </Field>
                  {!isRental && (
                    <Field name="price" label="Price" flex={1}>
                      <InputNumber min={0} />
                    </Field>
                  )}
                  <Field name="description" label="Description" flex={1}>
                    <InputText />
                    <SizableText size="$2" color="$gray10">
                      One short line shown to customers in the order app.
                    </SizableText>
                  </Field>
                  <Field name="imageUrl" label="Image URL" flex={1}>
                    <InputText />
                    <SizableText size="$2" color="$gray10">
                      Optional. Leave empty to use the product image.
                    </SizableText>
                  </Field>
                </XStack>
                {props.tags.length > 0 && (
                  <YStack gap="$2" marginTop="$3">
                    <Paragraph>Tags</Paragraph>
                    <ErrorMessage name="tagIds" />
                    <FieldWatch control={form.control} name={['tagIds']}>
                      {([tagIds]) => (
                        <XStack gap="$2" flexWrap="wrap">
                          {props.tags.map((tag) => {
                            const isSelected = tagIds.includes(tag.id);
                            return (
                              <Button
                                key={tag.id}
                                size="$3"
                                theme={tag.color}
                                variant={isSelected ? undefined : 'outlined'}
                                accessibilityRole="checkbox"
                                accessibilityLabel={tag.name}
                                aria-checked={isSelected}
                                icon={isSelected ? Check : undefined}
                                onPress={() =>
                                  form.setValue(
                                    'tagIds',
                                    isSelected
                                      ? tagIds.filter((id) => id !== tag.id)
                                      : [...tagIds, tag.id]
                                  )
                                }
                              >
                                {tag.name}
                              </Button>
                            );
                          })}
                        </XStack>
                      )}
                    </FieldWatch>
                  </YStack>
                )}
              </Card.Header>
            </Card>

            {!isRental && (
              <XStack gap="$3">
                <Card>
                  <Card.Header>
                    <Paragraph>Total Food Cost</Paragraph>
                    <FieldWatch control={form.control} name={['materials']}>
                      {([materials]) => (
                        <H4>
                          Rp.{' '}
                          {getVariantFoodCost(materials).toLocaleString('id')}
                        </H4>
                      )}
                    </FieldWatch>
                  </Card.Header>
                </Card>
                <Card>
                  <Card.Header>
                    <Paragraph>Food Cost Percentage</Paragraph>

                    <FieldWatch
                      control={form.control}
                      name={['price', 'materials']}
                    >
                      {([price, materials]) => (
                        <H4>
                          {(price > 0
                            ? (getVariantFoodCost(materials) / price) * 100
                            : 0
                          ).toFixed(1)}
                          %
                        </H4>
                      )}
                    </FieldWatch>
                  </Card.Header>
                </Card>
              </XStack>
            )}

            <Tabs
              tabs={[
                ...(isRental
                  ? [
                      {
                        value: 'pricing_tiers',
                        label: 'Pricing Tiers',
                        content: (
                          <YStack gap="$3">
                            <XStack
                              justifyContent="space-between"
                              alignItems="center"
                            >
                              <H3>Pricing Tiers</H3>
                              <Button
                                icon={Plus}
                                variant="outlined"
                                circular
                                size="$3"
                                onPress={() =>
                                  form.setValue('pricingTiers', [
                                    ...form.getValues('pricingTiers'),
                                    { upToMinutes: 0, price: 0 },
                                  ])
                                }
                              />
                            </XStack>
                            <Paragraph size="$2" color="$gray10">
                              A single tier behaves like a flat rate. e.g.,
                              "All Day" = one tier at 840 minutes (the cafe's
                              14-hour operating window).
                            </Paragraph>
                            <ErrorMessage name="pricingTiers" />
                            <FieldArray
                              control={form.control}
                              name="pricingTiers"
                              keyName="key"
                            >
                              {(fieldArray) => (
                                <>
                                  {fieldArray.fields.map(({ key }, index) => (
                                    <XStack
                                      key={key}
                                      gap="$3"
                                      alignItems="flex-end"
                                      $sm={{ flexDirection: 'column' }}
                                    >
                                      <Field
                                        name={`pricingTiers.${index}.upToMinutes`}
                                        label="Up To Minutes"
                                        flex={1}
                                      >
                                        <InputNumber min={1} />
                                      </Field>
                                      <Field
                                        name={`pricingTiers.${index}.price`}
                                        label="Price"
                                        flex={1}
                                      >
                                        <InputNumber min={0} />
                                      </Field>
                                      <Button
                                        icon={Trash}
                                        circular
                                        size="$3"
                                        theme="red"
                                        color="$red8"
                                        marginBottom="$2"
                                        onPress={() => fieldArray.remove(index)}
                                      />
                                    </XStack>
                                  ))}
                                </>
                              )}
                            </FieldArray>
                          </YStack>
                        ),
                      },
                    ]
                  : []),
                {
                  value: 'values',
                  label: 'Values',
                  content: (
                    <YStack gap="$3">
                      <H4>Variant Values</H4>
                      <ErrorMessage name="values" />
                      <XStack gap="$3" $sm={{ flexDirection: 'column' }}>
                        {props.product?.options.map((option, index) => (
                          <Field
                            key={option.id}
                            name={`values.${index}.optionValueId`}
                            label={option.name}
                            flex={1}
                          >
                            <Select
                              items={option.values.map((value) => ({
                                label: value.name,
                                value: value.id,
                              }))}
                            />
                          </Field>
                        ))}
                      </XStack>
                    </YStack>
                  ),
                },
                {
                  value: 'materials',
                  label: 'Materials',
                  content: (
                    <YStack gap="$5">
                      <FieldWatch control={form.control} name={['materials']}>
                        {([materials]) => (
                          <VariantInheritedMaterials
                            productMaterials={productMaterials}
                            variantMaterials={materials}
                          />
                        )}
                      </FieldWatch>
                      <MaterialAmountFieldArray
                        title={
                          productMaterials.length > 0
                            ? 'Variant Materials'
                            : 'Materials'
                        }
                        description={
                          productMaterials.length > 0
                            ? 'Only what this variant adds on top of the product materials, or a product material with a different amount.'
                            : undefined
                        }
                        sheetDescription="Material will automatically added to variant"
                        MaterialList={props.MaterialList}
                      />
                    </YStack>
                  ),
                },
                {
                  value: 'recipe',
                  label: 'Recipe',
                  content: (
                    <YStack gap="$3">
                      <SizableText size="$2" color="$gray10">
                        Internal preparation steps. Never shown to customers.
                      </SizableText>
                      <MarkdownEditor name="recipe" defaultMode="edit" />
                    </YStack>
                  ),
                },
              ]}
              defaultValue={isRental ? 'pricing_tiers' : 'materials'}
            />

            <Button
              disabled={props.isSubmitDisabled}
              onPress={form.handleSubmit(props.onSubmit)}
              theme="blue"
              icon={props.isSubmitting ? <Spinner /> : undefined}
            >
              Submit
            </Button>
          </>
        );
      }}
    </FormView>
  );
};
