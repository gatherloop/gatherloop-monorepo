import { Spinner, YStack } from 'tamagui';
import { Role } from '../../../../domain';
import { RoleListItem } from './RoleListItem';
import { EmptyView, ErrorView, SkeletonList } from '../base';
import { FlatList } from 'react-native';
import { match } from 'ts-pattern';

export type RoleListProps = {
  onRetryButtonPress: () => void;
  onEmptyActionPress: () => void;
  onEditMenuPress: (role: Role) => void;
  onDeleteMenuPress: (role: Role) => void;
  onItemPress: (role: Role) => void;
  isRevalidating?: boolean;
  variant:
    | { type: 'loading' }
    | { type: 'error' }
    | { type: 'empty' }
    | { type: 'loaded'; items: Role[] };
};

export const RoleList = ({
  onRetryButtonPress,
  onEmptyActionPress,
  onEditMenuPress,
  onDeleteMenuPress,
  onItemPress,
  isRevalidating,
  variant,
}: RoleListProps) => {
  return (
    <YStack gap="$3" flex={1}>
      {isRevalidating && <Spinner size="small" alignSelf="flex-end" />}
      {match(variant)
        .with({ type: 'loading' }, () => <SkeletonList />)
        .with({ type: 'empty' }, () => (
          <EmptyView
            title="Oops, Role is Empty"
            subtitle="Please create a new role"
            actionLabel="Create Role"
            onActionPress={onEmptyActionPress}
          />
        ))
        .with({ type: 'loaded' }, ({ items }) => (
          <FlatList
            nestedScrollEnabled
            data={items}
            renderItem={({ item }) => (
              <RoleListItem
                {...item}
                onEditMenuPress={() => onEditMenuPress(item)}
                onDeleteMenuPress={() => onDeleteMenuPress(item)}
                onPress={() => onItemPress(item)}
              />
            )}
            ItemSeparatorComponent={() => <YStack height="$1" />}
          />
        ))
        .with({ type: 'error' }, () => (
          <ErrorView
            title="Failed to Fetch Roles"
            subtitle="Please click the retry button to refetch data"
            onRetryButtonPress={onRetryButtonPress}
          />
        ))
        .exhaustive()}
    </YStack>
  );
};
