import { Paragraph, Text, XStack, YStack } from 'tamagui';
import { Product } from '../../../../domain/entities/Product';
import { formatRupiah } from '../../../../utils/currency';
import { ProductTagBadges } from '../tags/ProductTagBadges';
import { MenuItemThumbnail } from './MenuItemThumbnail';
import {
  MENU_OPTION_SUMMARY_MAX_VALUES,
  MenuOptionSummary,
  describeMenuCardOptions,
  getMenuCardOptions,
} from './MenuOptionSummary';

export type MenuProductCardProps = {
  product: Product;
  startingPrice: number | null;
  matchedLabels?: string[];
  variantNameById?: Record<number, string>;
  onPress: () => void;
};

const SoldOutBadge = () => (
  <XStack
    backgroundColor="$red5"
    paddingHorizontal="$2"
    paddingVertical="$1"
    borderRadius="$10"
    alignSelf="flex-start"
  >
    <Paragraph size="$1" color="$red11">
      Habis
    </Paragraph>
  </XStack>
);

const MatchedLabelChip = ({ label }: { label: string }) => (
  <XStack
    backgroundColor="$blue5"
    paddingHorizontal="$2"
    paddingVertical="$1"
    borderRadius="$10"
    alignSelf="flex-start"
  >
    <Paragraph size="$1" color="$blue11">
      {label}
    </Paragraph>
  </XStack>
);

export const MenuProductCard = ({
  product,
  startingPrice,
  matchedLabels,
  variantNameById,
  onPress,
}: MenuProductCardProps) => {
  const isSellable = product.isSellable;
  const menuCardOptions = getMenuCardOptions(product.options);
  const valueNamesOnCard = new Set(
    menuCardOptions.flatMap((option) =>
      option.values
        .slice(0, MENU_OPTION_SUMMARY_MAX_VALUES)
        .map((value) => value.name.toLowerCase())
    )
  );
  const matchedLabelsOnCard = (matchedLabels ?? []).filter((label) =>
    valueNamesOnCard.has(label.toLowerCase())
  );
  const matchedLabelsOffCard = (matchedLabels ?? []).filter(
    (label) => !valueNamesOnCard.has(label.toLowerCase())
  );
  const optionsDescription = describeMenuCardOptions(product.options);

  return (
    <XStack
      gap="$3"
      padding="$3"
      borderRadius="$6"
      backgroundColor="$color2"
      alignItems="center"
      minHeight={44}
      opacity={isSellable ? 1 : 0.5}
      onPress={isSellable ? onPress : undefined}
      cursor={isSellable ? 'pointer' : 'not-allowed'}
      accessibilityRole="button"
      accessibilityLabel={
        optionsDescription
          ? `${product.name}. ${optionsDescription}`
          : product.name
      }
      accessibilityState={{ disabled: !isSellable }}
    >
      <MenuItemThumbnail
        imageUrl={product.imageUrl}
        station={product.category.station}
        width={72}
        height={72}
        flexShrink={0}
      />

      <YStack flex={1} gap="$1">
        <XStack alignItems="center" gap="$2">
          <Text fontWeight="bold" numberOfLines={1} flexShrink={1}>
            {product.name}
          </Text>
          {!isSellable && <SoldOutBadge />}
        </XStack>

        {product.description ? (
          <Paragraph
            size="$2"
            color="$color10"
            numberOfLines={menuCardOptions.length > 0 ? 1 : 2}
          >
            {product.description}
          </Paragraph>
        ) : null}

        <ProductTagBadges
          tags={product.tags}
          variantNameById={variantNameById}
        />

        <MenuOptionSummary
          options={menuCardOptions}
          highlightedValueNames={matchedLabelsOnCard}
        />

        {matchedLabelsOffCard.length > 0 && (
          <XStack gap="$1" flexWrap="wrap">
            {matchedLabelsOffCard.map((label) => (
              <MatchedLabelChip key={label} label={label} />
            ))}
          </XStack>
        )}

        {startingPrice !== null && <Text>{formatRupiah(startingPrice)}</Text>}
      </YStack>
    </XStack>
  );
};
