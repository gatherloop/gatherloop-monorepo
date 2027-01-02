import { Pencil, Trash } from '@tamagui/lucide-icons';
import { ListItem } from '../base';
import { XStackProps } from 'tamagui';

export type GameCategoryListItemProps = {
  name: string;
  onEditMenuPress?: () => void;
  onDeleteMenuPress?: () => void;
} & XStackProps;

export const GameCategoryListItem = ({
  name,
  onDeleteMenuPress,
  onEditMenuPress,
  ...xStackProps
}: GameCategoryListItemProps) => {
  return (
    <ListItem
      title={name}
      menus={[
        { title: 'Edit', icon: Pencil, onPress: onEditMenuPress },
        { title: 'Delete', icon: Trash, onPress: onDeleteMenuPress },
      ]}
      {...xStackProps}
    />
  );
};
