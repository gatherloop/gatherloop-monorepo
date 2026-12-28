import { Card, H3, Paragraph, SizableText, XStack, YStack } from 'tamagui';
import { MaterialAmount, MaterialAmountForm } from '../../../../domain';

export type VariantInheritedMaterialsProps = {
  productMaterials: MaterialAmount[];
  variantMaterials: MaterialAmountForm[];
};

const formatAmount = (amount: number) =>
  amount.toLocaleString('id', { maximumFractionDigits: 2 });

export const VariantInheritedMaterials = ({
  productMaterials,
  variantMaterials,
}: VariantInheritedMaterialsProps) => {
  if (productMaterials.length === 0) {
    return null;
  }

  return (
    <YStack gap="$3">
      <H3>From Product</H3>
      <SizableText size="$2" color="$gray10">
        Shared by every variant and edited on the product. Add the same material
        below to change its amount for this variant.
      </SizableText>
      {productMaterials.map(({ id, material, amount }) => {
        const override = variantMaterials.find(
          ({ materialId }) => materialId === material.id
        );

        return (
          <Card key={id} padding="$3" opacity={override ? 0.7 : 1}>
            <XStack
              accessibilityLabel={`Inherited ${material.name}`}
              justifyContent="space-between"
              alignItems="center"
              gap="$3"
              $sm={{ flexDirection: 'column', alignItems: 'flex-start' }}
            >
              <YStack flex={1}>
                <Paragraph fontWeight="bold">{material.name}</Paragraph>
                <Paragraph
                  textDecorationLine={override ? 'line-through' : 'none'}
                >
                  {formatAmount(amount)} {material.unit}
                </Paragraph>
                {override && (
                  <SizableText size="$2" color="$orange10">
                    Overridden on this variant: {formatAmount(override.amount)}{' '}
                    {material.unit}
                  </SizableText>
                )}
              </YStack>
              {override ? (
                <SizableText size="$2" color="$gray10">
                  Counted in Variant Materials
                </SizableText>
              ) : (
                <YStack alignItems="flex-end">
                  <Paragraph>Subtotal</Paragraph>
                  <Paragraph fontWeight="bold">
                    Rp. {(material.price * amount).toLocaleString('id')}
                  </Paragraph>
                </YStack>
              )}
            </XStack>
          </Card>
        );
      })}
    </YStack>
  );
};
