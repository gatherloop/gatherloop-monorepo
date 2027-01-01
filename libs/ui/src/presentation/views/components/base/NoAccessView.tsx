import { Lock } from '@tamagui/lucide-icons';
import { H4, Paragraph, YStack } from 'tamagui';

export const NoAccessView = () => (
  <YStack flex={1} alignItems="center" justifyContent="center" gap="$3">
    <Lock size="$5" />
    <H4 textAlign="center">You don't have access to this page</H4>
    <Paragraph textAlign="center">
      Ask a super admin to update your role if you need it.
    </Paragraph>
  </YStack>
);
