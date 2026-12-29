import { X } from '@tamagui/lucide-icons';
import {
  Button,
  Paragraph,
  ScrollView,
  Text,
  TextArea,
  XStack,
  YStack,
} from 'tamagui';
import { match, P } from 'ts-pattern';
import { Product } from '../../../../domain/entities/Product';
import { VariantTag } from '../../../../domain/entities/Tag';
import { formatRupiah } from '../../../../utils/currency';
import { ErrorView } from '../../components/base/ErrorView';
import { LoadingView } from '../../components/base/LoadingView';
import { Sheet } from '../../components/base/Sheet/Sheet';
import {
  PendingPaymentNotice,
  PendingPaymentNoticeProps,
} from '../../components/cart/PendingPaymentNotice';
import { AmountStepper } from '../../components/menu/AmountStepper';
import { MenuItemThumbnail } from '../../components/menu/MenuItemThumbnail';
import { OptionValueChipGroup } from '../../components/menu/OptionValueChipGroup';
import { TagBadge } from '../../components/tags/TagBadge';

export type MenuItemDetailScreenVariant =
  | { type: 'loading' }
  | { type: 'error' }
  | {
      type: 'ready';
      product: Product;
      price: number | null;
      variantErrorMessage: string | null;
      isVariantSellable: boolean | null;
      variantTags?: VariantTag[];
      remainingQuantity?: number;
    };

export type MenuItemDetailOrdering = {
  amount: number;
  onAmountChange: (amount: number) => void;
  note: string;
  onNoteChange: (note: string) => void;
  ctaState: 'ready' | 'incomplete' | 'resolving';
  validationMessage: string | null;
  onAddToCartPress: () => void;
  lockedNotice: PendingPaymentNoticeProps | null;
};

export type MenuItemDetailScreenProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  variant: MenuItemDetailScreenVariant;
  selectedOptionValueIds: number[];
  onSelectOptionValue: (optionId: number, optionValueId: number) => void;
  optionValueAvailability: Record<number, boolean>;
  missingOptionNames: string[];
  onRetryButtonPress: () => void;
  ordering: MenuItemDetailOrdering | null;
};

export const MenuItemDetailScreen = ({
  isOpen,
  onOpenChange,
  variant,
  selectedOptionValueIds,
  onSelectOptionValue,
  optionValueAvailability,
  missingOptionNames,
  onRetryButtonPress,
  ordering,
}: MenuItemDetailScreenProps) => {
  return (
    <Sheet isOpen={isOpen} onOpenChange={onOpenChange}>
      <YStack flex={1}>
        <XStack justifyContent="flex-end" padding="$3">
          <Button
            icon={X}
            variant="outlined"
            circular
            width={44}
            height={44}
            onPress={() => onOpenChange(false)}
            accessibilityLabel="Tutup"
          />
        </XStack>

        {match(variant)
          .with({ type: 'loading' }, () => (
            <LoadingView title="Memuat produk..." />
          ))
          .with({ type: 'error' }, () => (
            <ErrorView
              title="Gagal memuat produk"
              subtitle="Terjadi kesalahan. Silakan coba lagi."
              onRetryButtonPress={onRetryButtonPress}
            />
          ))
          .with(
            { type: 'ready' },
            ({
              product,
              price,
              variantErrorMessage,
              isVariantSellable,
              variantTags,
              remainingQuantity,
            }) => (
              <YStack flex={1}>
                <ScrollView flex={1}>
                  <YStack gap="$4" paddingHorizontal="$4" paddingBottom="$4">
                    <MenuItemThumbnail
                      imageUrl={product.imageUrl}
                      station={product.category.station}
                      width="100%"
                      height={220}
                    />

                    <YStack gap="$2">
                      <Text fontSize="$7" fontWeight="bold">
                        {product.name}
                      </Text>
                      {variantTags && variantTags.length > 0 ? (
                        <XStack gap="$1" flexWrap="wrap">
                          {[...variantTags]
                            .sort(
                              (a, b) =>
                                a.tag.sortOrder - b.tag.sortOrder ||
                                a.tag.id - b.tag.id
                            )
                            .map(({ tag }) => (
                              <TagBadge
                                key={tag.id}
                                label={tag.name}
                                color={tag.color}
                              />
                            ))}
                        </XStack>
                      ) : null}
                      {product.description ? (
                        <Paragraph color="$color10">
                          {product.description}
                        </Paragraph>
                      ) : null}
                    </YStack>

                    {product.options.map((option) => (
                      <OptionValueChipGroup
                        key={option.id}
                        option={option}
                        hasError={
                          ordering !== null &&
                          missingOptionNames.includes(option.name)
                        }
                        selectedOptionValueId={
                          selectedOptionValueIds.find((id) =>
                            option.values.some((value) => value.id === id)
                          ) ?? null
                        }
                        onSelectOptionValue={(optionValueId) =>
                          onSelectOptionValue(option.id, optionValueId)
                        }
                        isOptionValueAvailable={optionValueAvailability}
                      />
                    ))}

                    {variantErrorMessage ? (
                      <Text color="$red10">{variantErrorMessage}</Text>
                    ) : null}

                    {ordering ? (
                      <>
                        <YStack gap="$2">
                          <Text fontWeight="bold">Catatan</Text>
                          <TextArea
                            placeholder="Contoh: less sugar"
                            value={ordering.note}
                            onChangeText={ordering.onNoteChange}
                            accessibilityLabel="Catatan"
                            minHeight={80}
                            maxLength={255}
                          />
                        </YStack>

                        <XStack
                          justifyContent="space-between"
                          alignItems="center"
                        >
                          <Text fontWeight="bold">Jumlah</Text>
                          <AmountStepper
                            amount={ordering.amount}
                            onChange={ordering.onAmountChange}
                            max={remainingQuantity}
                            size="sm"
                          />
                        </XStack>
                      </>
                    ) : null}
                  </YStack>
                </ScrollView>

                <YStack
                  padding="$4"
                  gap="$2"
                  borderTopWidth={1}
                  borderTopColor="$borderColor"
                  backgroundColor="$background"
                >
                  {ordering ? (
                    <MenuItemDetailOrderingFooter
                      ordering={ordering}
                      price={price}
                      isVariantSellable={isVariantSellable}
                    />
                  ) : (
                    <MenuItemDetailBrowseFooter
                      price={price}
                      isVariantSellable={isVariantSellable}
                      hasMissingOptions={missingOptionNames.length > 0}
                    />
                  )}
                </YStack>
              </YStack>
            )
          )
          .exhaustive()}
      </YStack>
    </Sheet>
  );
};

type MenuItemDetailOrderingFooterProps = {
  ordering: MenuItemDetailOrdering;
  price: number | null;
  isVariantSellable: boolean | null;
};

const MenuItemDetailOrderingFooter = ({
  ordering: {
    amount,
    ctaState,
    validationMessage,
    onAddToCartPress,
    lockedNotice,
  },
  price,
  isVariantSellable,
}: MenuItemDetailOrderingFooterProps) => {
  if (lockedNotice) return <PendingPaymentNotice {...lockedNotice} />;

  return (
    <>
      {validationMessage ? (
        <Text color="$red10">{validationMessage}</Text>
      ) : null}
      <Button
        theme="blue"
        size="$5"
        minHeight={44}
        disabled={ctaState === 'resolving' || isVariantSellable === false}
        onPress={onAddToCartPress}
      >
        {match({ ctaState, price, isVariantSellable })
          .with({ isVariantSellable: false }, () => 'Stok habis')
          .with(
            { ctaState: 'ready', price: P.number },
            ({ price }) =>
              `Tambah ke Keranjang · ${formatRupiah(price * amount)}`
          )
          .with({ ctaState: 'resolving' }, () => 'Menghitung harga...')
          .otherwise(() => 'Tambah ke Keranjang')}
      </Button>
    </>
  );
};

type MenuItemDetailBrowseFooterProps = {
  price: number | null;
  isVariantSellable: boolean | null;
  hasMissingOptions: boolean;
};

const MenuItemDetailBrowseFooter = ({
  price,
  isVariantSellable,
  hasMissingOptions,
}: MenuItemDetailBrowseFooterProps) => (
  <YStack gap="$1">
    <Text fontSize="$6" fontWeight="bold">
      {match({ price, isVariantSellable, hasMissingOptions })
        .with({ isVariantSellable: false }, () => 'Stok habis')
        .with({ price: P.number }, ({ price }) => formatRupiah(price))
        .with(
          { hasMissingOptions: true },
          () => 'Pilih varian untuk melihat harga'
        )
        .otherwise(() => 'Menghitung harga...')}
    </Text>
    <Text color="$color10">Pesan dengan memindai QR di meja</Text>
  </YStack>
);
