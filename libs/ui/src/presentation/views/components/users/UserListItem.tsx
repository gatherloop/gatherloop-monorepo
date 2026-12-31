import { KeyRound, Pencil, ShieldCheck, UserX } from '@tamagui/lucide-icons';
import { ListItem } from '../base';

export type UserListItemProps = {
  name: string;
  username: string;
  roleName: string;
  onEditMenuPress: () => void;
  onDeactivateMenuPress?: () => void;
  onPress: () => void;
};

export const UserListItem = ({
  name,
  username,
  roleName,
  onEditMenuPress,
  onDeactivateMenuPress,
  onPress,
}: UserListItemProps) => (
  <ListItem
    title={name}
    menus={[
      { title: 'Edit', icon: Pencil, onPress: onEditMenuPress },
      { title: 'Deactivate', icon: UserX, onPress: onDeactivateMenuPress },
    ]}
    footerItems={[
      { label: 'Username', value: username, icon: KeyRound },
      { label: 'Role', value: roleName, icon: ShieldCheck },
    ]}
    onPress={onPress}
  />
);
