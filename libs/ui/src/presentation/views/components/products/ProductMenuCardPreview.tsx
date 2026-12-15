import { Paragraph, SizableText, Text, XStack, YStack } from 'tamagui';
import { Eye } from '@tamagui/lucide-icons';
import {
  MenuOptionSummary,
  MenuOptionSummaryOption,
  getMenuCardOptions,
} from '../menu/MenuOptionSummary';

export type ProductMenuCardPreviewProps = {
  productName: string;
  options: MenuOptionSummaryOption[];
};

export const ProductMenuCardPreview = ({
  productName,
  options,
}: ProductMenuCardPreviewProps) => {
  const hasVisibleOptions = getMenuCardOptions(options).length > 0;

  return (
    <YStack
      gap="$2"
      padding="$3"
      borderRadius="$4"
      borderWidth={1}
      borderStyle="dashed"
      borderColor={hasVisibleOptions ? '$blue7' : '$borderColor'}
      backgroundColor={hasVisibleOptions ? '$blue2' : '$color1'}
      accessibilityLabel="Menu card preview"
    >
      <XStack gap="$2" alignItems="center">
        <Eye size={14} color="$gray10" />
        <SizableText size="$2" color="$gray10">
          Menu card preview: what guests see before they tap the product
        </SizableText>
      </XStack>

      <YStack
        gap="$1.5"
        padding="$3"
        borderRadius="$6"
        backgroundColor="$color2"
        maxWidth={420}
      >
        <Text fontWeight="bold" numberOfLines={1}>
          {productName.trim() === '' ? 'Product name' : productName}
        </Text>
        {hasVisibleOptions ? (
          <MenuOptionSummary options={options} />
        ) : (
          <Paragraph size="$2" color="$color10">
            No options shown on the menu card. Guests see only the product name.
          </Paragraph>
        )}
      </YStack>
    </YStack>
  );
};
