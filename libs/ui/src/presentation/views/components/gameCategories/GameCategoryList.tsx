import { Spinner, YStack } from 'tamagui';
import { GameCategoryListItem } from './GameCategoryListItem';
import { EmptyView, ErrorView, SkeletonList } from '../base';
import { FlatList } from 'react-native';
import { match } from 'ts-pattern';
import { GameCategory } from '../../../../domain';

export type GameCategoryListProps = {
  onRetryButtonPress: () => void;
  onEmptyActionPress?: () => void;
  onDeleteMenuPress?: (gameCategory: GameCategory) => void;
  onEditMenuPress?: (gameCategory: GameCategory) => void;
  onItemPress?: (gameCategory: GameCategory) => void;
  isRevalidating?: boolean;
  variant:
    | { type: 'loading' }
    | { type: 'error' }
    | { type: 'empty' }
    | { type: 'loaded'; gameCategories: GameCategory[] };
};

export const GameCategoryList = ({
  onRetryButtonPress,
  onEmptyActionPress,
  onDeleteMenuPress,
  onEditMenuPress,
  onItemPress,
  isRevalidating,
  variant,
}: GameCategoryListProps) => {
  return (
    <YStack gap="$3" flex={1}>
      {isRevalidating && <Spinner size="small" alignSelf="flex-end" />}
      {match(variant)
        .with({ type: 'loading' }, () => <SkeletonList />)
        .with({ type: 'empty' }, () => (
          <EmptyView
            title="Oops, Game Category is Empty"
            subtitle="Please create a new game category"
            actionLabel="Create Game Category"
            onActionPress={onEmptyActionPress}
          />
        ))
        .with({ type: 'loaded' }, ({ gameCategories }) => (
          <FlatList
            nestedScrollEnabled
            data={gameCategories}
            renderItem={({ item }) => (
              <GameCategoryListItem
                name={item.name}
                gameCount={item.gameCount}
                onDeleteMenuPress={
                  onDeleteMenuPress ? () => onDeleteMenuPress(item) : undefined
                }
                onEditMenuPress={
                  onEditMenuPress ? () => onEditMenuPress(item) : undefined
                }
                onPress={onItemPress ? () => onItemPress(item) : undefined}
              />
            )}
            ItemSeparatorComponent={() => <YStack height="$1" />}
          />
        ))
        .with({ type: 'error' }, () => (
          <ErrorView
            title="Failed to Fetch Game Categories"
            subtitle="Please click the retry button to refetch data"
            onRetryButtonPress={onRetryButtonPress}
          />
        ))
        .otherwise(() => null)}
    </YStack>
  );
};
