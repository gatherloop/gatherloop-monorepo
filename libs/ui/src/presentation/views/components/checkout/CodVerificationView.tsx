import { Paragraph, ScrollView, SizableText, Text, YStack } from 'tamagui';
import { PaymentItem } from '../../../../domain/entities/Payment';
import { OrderItemsSummary } from '../orderStatus/OrderItemsSummary';

export type CodVerificationViewProps = {
  transactionNumber: number;
  items: PaymentItem[];
  amount: number;
};

const NUMBER_BADGE_SIZE = 120;

export const CodVerificationView = ({
  transactionNumber,
  items,
  amount,
}: CodVerificationViewProps) => (
  <YStack flex={1} gap="$4" alignItems="center">
    <YStack
      width={NUMBER_BADGE_SIZE}
      height={NUMBER_BADGE_SIZE}
      borderRadius={NUMBER_BADGE_SIZE / 2}
      backgroundColor="$orange5"
      alignItems="center"
      justifyContent="center"
    >
      <SizableText color="$orange11" fontSize="$10" fontWeight="bold">
        #{transactionNumber}
      </SizableText>
    </YStack>

    <Text fontWeight="bold" fontSize="$6" textAlign="center">
      Menunggu konfirmasi barista…
    </Text>

    <ScrollView flex={1}>
      <OrderItemsSummary items={items} amount={amount} />
    </ScrollView>

    <Paragraph textAlign="center" color="$color10">
      Pesanan akan dibuat setelah barista mengonfirmasi.
    </Paragraph>
  </YStack>
);
