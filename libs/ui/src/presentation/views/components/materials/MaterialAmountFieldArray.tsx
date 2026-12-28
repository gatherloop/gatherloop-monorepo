import { ReactNode, useState } from 'react';
import { useFormContext } from 'react-hook-form';
import {
  Button,
  H3,
  H4,
  Paragraph,
  ScrollView,
  SizableText,
  XStack,
  YStack,
} from 'tamagui';
import { Plus, Trash } from '@tamagui/lucide-icons';
import {
  ErrorMessage,
  FieldArray,
  FieldWatch,
  InputNumber,
  Sheet,
} from '../base';
import { MaterialListItem } from './MaterialListItem';
import { Material, MaterialAmountForm } from '../../../../domain';

type MaterialAmountFormValues = { materials: MaterialAmountForm[] };

export type MaterialAmountFieldArrayProps = {
  title: string;
  description?: string;
  sheetDescription: string;
  MaterialList: (onAddMaterial: (material: Material) => void) => ReactNode;
};

export const MaterialAmountFieldArray = (
  props: MaterialAmountFieldArrayProps
) => {
  const [isMaterialSheetOpen, setIsMaterialSheetOpen] = useState(false);
  const form = useFormContext<MaterialAmountFormValues>();

  return (
    <YStack gap="$3">
      <XStack justifyContent="space-between" alignItems="center">
        <H3>{props.title}</H3>
        <Button
          icon={Plus}
          variant="outlined"
          circular
          size="$3"
          accessibilityLabel={`Add ${props.title}`}
          onPress={() => setIsMaterialSheetOpen(true)}
        />
      </XStack>
      {props.description && (
        <SizableText size="$2" color="$gray10">
          {props.description}
        </SizableText>
      )}
      <ErrorMessage name="materials" />
      <FieldArray control={form.control} name="materials" keyName="key">
        {(fieldArray) => {
          const onAddMaterial = (newMaterial: Material) => {
            const itemIndex = fieldArray.fields.findIndex(
              ({ material }) => material.id === newMaterial.id
            );

            if (itemIndex !== -1) {
              const existing = form.getValues('materials')[itemIndex];
              fieldArray.update(itemIndex, {
                ...existing,
                amount: existing.amount + 1,
              });
            } else {
              fieldArray.append({
                materialId: newMaterial.id,
                amount: 1,
                material: newMaterial,
              });
            }

            setIsMaterialSheetOpen(false);
          };

          return (
            <>
              <Sheet
                isOpen={isMaterialSheetOpen}
                onOpenChange={setIsMaterialSheetOpen}
              >
                <YStack gap="$3" flex={1} padding="$5">
                  <YStack>
                    <H4 textAlign="center">Choose Materials</H4>
                    <Paragraph textAlign="center">
                      {props.sheetDescription}
                    </Paragraph>
                  </YStack>
                  <ScrollView flex={1}>
                    {props.MaterialList(onAddMaterial)}
                  </ScrollView>
                </YStack>
              </Sheet>
              {fieldArray.fields.map(({ material, key }, index) => (
                <XStack gap="$3" key={key} $sm={{ flexDirection: 'column' }}>
                  <MaterialListItem
                    name={material.name}
                    price={material.price}
                    unit={material.unit}
                    weeklyUsage={material.weeklyUsage}
                    purchaseUnit={material.purchaseUnit}
                    minimumStock={material.minimumStock}
                    normalStock={material.normalStock}
                    isStockCheckRequired={material.isStockCheckRequired}
                    supplierName={material.suppliers[0]?.supplier.name}
                    flex={1}
                  />
                  <YStack alignItems="flex-end" gap="$3">
                    <YStack>
                      <Paragraph>Subtotal</Paragraph>
                      <FieldWatch
                        control={form.control}
                        name={[`materials.${index}.amount`]}
                      >
                        {([amount]) => (
                          <H4>
                            Rp. {(material.price * amount).toLocaleString('id')}
                          </H4>
                        )}
                      </FieldWatch>
                    </YStack>

                    <XStack alignItems="center" gap="$3">
                      <Button
                        icon={Trash}
                        circular
                        size="$2"
                        theme="red"
                        color="$red8"
                        accessibilityLabel={`Remove ${material.name}`}
                        onPress={() => fieldArray.remove(index)}
                      />
                      <InputNumber
                        name={`materials.${index}.amount`}
                        maxWidth={100}
                        fractionDigit={2}
                      />
                    </XStack>
                  </YStack>
                </XStack>
              ))}
            </>
          );
        }}
      </FieldArray>
    </YStack>
  );
};
