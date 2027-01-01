import { Check } from '@tamagui/lucide-icons';
import { Controller } from 'react-hook-form';
import { Card, Checkbox, H5, Paragraph, Switch, Text, XStack, YStack } from 'tamagui';
import {
  Permission,
  PermissionModule,
  permissionModules,
  setModuleAccess,
  setPermissionAccess,
} from '../../../../domain';
import {
  getPermissionLabel,
  moduleDescriptions,
  moduleLabels,
} from './permissionLabels';

type RoleModuleCardProps = {
  module: PermissionModule;
  granted: Permission[];
  onChange: (granted: Permission[]) => void;
};

const RoleModuleCard = ({ module, granted, onChange }: RoleModuleCardProps) => {
  const label = moduleLabels[module.name];
  const description = moduleDescriptions[module.name];
  const permissions: readonly Permission[] = module.permissions;
  const allowedCount = permissions.filter((permission) =>
    granted.includes(permission)
  ).length;

  return (
    <Card
      bordered
      padding="$3"
      gap="$3"
      flexGrow={1}
      flexShrink={1}
      flexBasis={280}
    >
      <XStack justifyContent="space-between" alignItems="center" gap="$3">
        <YStack flex={1}>
          <H5>{label}</H5>
          <Paragraph size="$2" color="$gray10">
            {`${allowedCount} of ${permissions.length} allowed`}
          </Paragraph>
        </YStack>
        <Switch
          size="$3"
          accessibilityLabel={label}
          checked={allowedCount > 0}
          onCheckedChange={(isAllowed) =>
            onChange(setModuleAccess(granted, module, isAllowed))
          }
          // @ts-expect-error type is a valid HTML attribute on the underlying button
          type="button"
        >
          <Switch.Thumb animation="quicker" />
        </Switch>
      </XStack>

      {description && (
        <Paragraph size="$2" color="$gray10">
          {description}
        </Paragraph>
      )}

      {permissions.length > 1 && (
        <XStack flexWrap="wrap" columnGap="$4" rowGap="$2">
          {permissions.map((permission) => {
            const isAllowed = granted.includes(permission);
            const actionLabel = getPermissionLabel(permission);
            const toggle = () =>
              onChange(setPermissionAccess(granted, permission, !isAllowed));
            return (
              <XStack key={permission} alignItems="center" gap="$2">
                <Checkbox
                  size="$4"
                  checked={isAllowed}
                  onCheckedChange={toggle}
                  accessibilityLabel={`${label}: ${actionLabel}`}
                >
                  <Checkbox.Indicator>
                    <Check />
                  </Checkbox.Indicator>
                </Checkbox>
                <Text cursor="pointer" userSelect="none" onPress={toggle}>
                  {actionLabel}
                </Text>
              </XStack>
            );
          })}
        </XStack>
      )}
    </Card>
  );
};

export const RolePermissionsField = () => (
  <Controller
    name="permissions"
    render={({ field }) => (
      <XStack flexWrap="wrap" gap="$3">
        {permissionModules.map((module) => (
          <RoleModuleCard
            key={module.name}
            module={module}
            granted={field.value}
            onChange={field.onChange}
          />
        ))}
      </XStack>
    )}
  />
);
