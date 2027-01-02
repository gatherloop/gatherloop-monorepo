import { Pencil, Trash } from '@tamagui/lucide-icons';
import { ListItem } from '../base';
import { XStackProps } from 'tamagui';

export type GameCategoryListItemProps = {
  name: string;
  gameCount: number;
  onEditMenuPress?: () => void;
  onDeleteMenuPress?: () => void;
} & XStackProps;

export const GameCategoryListItem = ({
  name,
  gameCount,
  onDeleteMenuPress,
  onEditMenuPress,
  ...xStackProps
}: GameCategoryListItemProps) => {
  return (
    <ListItem
      title={name}
      subtitle={`${gameCount} ${gameCount === 1 ? 'game' : 'games'}`}
      menus={[
        { title: 'Edit', icon: Pencil, onPress: onEditMenuPress },
        { title: 'Delete', icon: Trash, onPress: onDeleteMenuPress },
      ]}
      {...xStackProps}
    />
  );
};
