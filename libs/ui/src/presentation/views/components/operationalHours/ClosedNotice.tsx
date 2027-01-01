import { Text, YStack } from 'tamagui';

export type ClosedNoticeProps = {
  nextOpeningLabel: string | null;
};

export const ClosedNotice = ({ nextOpeningLabel }: ClosedNoticeProps) => (
  <YStack
    gap="$1"
    padding="$3"
    theme="orange"
    backgroundColor="$background"
    borderColor="$borderColor"
    borderWidth="$1"
    borderRadius="$4"
  >
    <Text color="$orange11" fontWeight="bold" textAlign="center">
      {nextOpeningLabel
        ? `Kami sedang tutup. Buka lagi ${nextOpeningLabel}.`
        : 'Kami sedang tutup.'}
    </Text>
    <Text color="$orange11" textAlign="center">
      Anda tetap bisa melihat menu dan mengisi keranjang, tetapi belum bisa
      membayar.
    </Text>
  </YStack>
);
