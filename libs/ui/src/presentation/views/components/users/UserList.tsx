import { Spinner, YStack } from 'tamagui';
import { User } from '../../../../domain';
import { UserListItem } from './UserListItem';
import { EmptyView, ErrorView, SkeletonList } from '../base';
import { FlatList } from 'react-native';
import { match } from 'ts-pattern';

export type UserListProps = {
  onRetryButtonPress: () => void;
  onEmptyActionPress: () => void;
  onEditMenuPress: (user: User) => void;
  onDeactivateMenuPress: (user: User) => void;
  currentUserId: number | null;
  onItemPress: (user: User) => void;
  isRevalidating?: boolean;
  variant:
    | { type: 'loading' }
    | { type: 'error' }
    | { type: 'empty' }
    | { type: 'loaded'; items: User[] };
};

export const UserList = ({
  onRetryButtonPress,
  onEmptyActionPress,
  onEditMenuPress,
  onDeactivateMenuPress,
  currentUserId,
  onItemPress,
  isRevalidating,
  variant,
}: UserListProps) => {
  return (
    <YStack gap="$3" flex={1}>
      {isRevalidating && <Spinner size="small" alignSelf="flex-end" />}
      {match(variant)
        .with({ type: 'loading' }, () => <SkeletonList />)
        .with({ type: 'empty' }, () => (
          <EmptyView
            title="Oops, User is Empty"
            subtitle="Please create a new user"
            actionLabel="Create User"
            onActionPress={onEmptyActionPress}
          />
        ))
        .with({ type: 'loaded' }, ({ items }) => (
          <FlatList
            nestedScrollEnabled
            data={items}
            renderItem={({ item }) => (
              <UserListItem
                name={item.name}
                username={item.username}
                roleName={item.role.name}
                onEditMenuPress={() => onEditMenuPress(item)}
                onDeactivateMenuPress={
                  item.id === currentUserId
                    ? undefined
                    : () => onDeactivateMenuPress(item)
                }
                onPress={() => onItemPress(item)}
              />
            )}
            ItemSeparatorComponent={() => <YStack height="$1" />}
          />
        ))
        .with({ type: 'error' }, () => (
          <ErrorView
            title="Failed to Fetch Users"
            subtitle="Please click the retry button to refetch data"
            onRetryButtonPress={onRetryButtonPress}
          />
        ))
        .exhaustive()}
    </YStack>
  );
};
