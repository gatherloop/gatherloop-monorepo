import { Button } from 'tamagui';
import { Link } from 'solito/link';
import { Plus } from '@tamagui/lucide-icons';
import { WalletList, Layout } from '../../components';
import { Wallet, Profile } from '../../../../domain';

export type WalletListScreenProps = {
  onLogoutPress: () => void;
  currentProfile: Profile | null;
  onEditMenuPress?: (wallet: Wallet) => void;
  onItemPress: (wallet: Wallet) => void;
  onTransferMenuPress: (wallet: Wallet) => void;
  onRetryButtonPress: () => void;
  variant: { type: 'loading' } | { type: 'error' } | { type: 'empty' } | { type: 'loaded'; items: Wallet[] };
  isRevalidating?: boolean;
  onEmptyActionPress?: () => void;
};

export const WalletListScreen = ({
  onLogoutPress,
  currentProfile,
  onEditMenuPress,
  onItemPress,
  onTransferMenuPress,
  onRetryButtonPress,
  variant,
  isRevalidating,
  onEmptyActionPress,
}: WalletListScreenProps) => {
  return (
    <Layout
      onLogoutPress={onLogoutPress}
      currentProfile={currentProfile}
      title="Wallets"
      rightActionItem={
        onEmptyActionPress && (
          <Link href="/wallets/create">
            <Button size="$3" icon={Plus} variant="outlined" disabled />
          </Link>
        )
      }
    >
      <WalletList
        variant={variant}
        onRetryButtonPress={onRetryButtonPress}
        onEditMenuPress={onEditMenuPress}
        onItemPress={onItemPress}
        onTransferMenuPress={onTransferMenuPress}
        isRevalidating={isRevalidating}
        onEmptyActionPress={onEmptyActionPress}
      />
    </Layout>
  );
};
