import { Lock, Pencil, ShieldCheck, Trash } from '@tamagui/lucide-icons';
import { Permission, permissionModules } from '../../../../domain';
import { ListItem } from '../base';

export type RoleListItemProps = {
  name: string;
  isSuperAdmin: boolean;
  permissions: Permission[];
  onEditMenuPress?: () => void;
  onDeleteMenuPress?: () => void;
  onPress?: () => void;
};

export const RoleListItem = ({
  name,
  isSuperAdmin,
  permissions,
  onEditMenuPress,
  onDeleteMenuPress,
  onPress,
}: RoleListItemProps) => {
  const visibleModuleCount = permissionModules.filter((module) =>
    permissions.includes(module.permissions[0])
  ).length;

  return (
    <ListItem
      title={name}
      menus={
        isSuperAdmin
          ? []
          : [
              { title: 'Edit', icon: Pencil, onPress: onEditMenuPress },
              { title: 'Delete', icon: Trash, onPress: onDeleteMenuPress },
            ]
      }
      footerItems={[
        {
          label: 'Access',
          value: isSuperAdmin
            ? 'Full access, cannot be changed'
            : `${visibleModuleCount} of ${permissionModules.length} modules`,
          icon: isSuperAdmin ? Lock : ShieldCheck,
        },
      ]}
      onPress={isSuperAdmin ? undefined : onPress}
    />
  );
};
