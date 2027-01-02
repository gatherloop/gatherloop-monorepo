export const permissionModules = [
  {
    name: 'dashboard',
    permissions: ['dashboard.view'],
  },
  {
    name: 'transaction',
    permissions: [
      'transaction.view',
      'transaction.create',
      'transaction.update',
      'transaction.delete',
      'transaction.pay',
      'transaction.unpay',
      'transaction.complete',
      'transaction.uncomplete',
      'transaction.verify',
    ],
  },
  {
    name: 'rental',
    permissions: [
      'rental.view',
      'rental.checkin',
      'rental.checkout',
      'rental.delete',
    ],
  },
  {
    name: 'coupon',
    permissions: [
      'coupon.view',
      'coupon.create',
      'coupon.update',
      'coupon.delete',
    ],
  },
  {
    name: 'ticket',
    permissions: [
      'ticket.view',
      'ticket.create',
      'ticket.update',
      'ticket.delete',
    ],
  },
  {
    name: 'table',
    permissions: [
      'table.view',
      'table.create',
      'table.update',
      'table.delete',
      'table.regenerate_code',
    ],
  },
  {
    name: 'category',
    permissions: [
      'category.view',
      'category.create',
      'category.update',
      'category.delete',
    ],
  },
  {
    name: 'tag',
    permissions: [
      'tag.view',
      'tag.create',
      'tag.update',
      'tag.delete',
      'tag.assign',
    ],
  },
  {
    name: 'product',
    permissions: [
      'product.view',
      'product.create',
      'product.update',
      'product.delete',
    ],
  },
  {
    name: 'recipe',
    permissions: ['recipe.view'],
  },
  {
    name: 'material',
    permissions: [
      'material.view',
      'material.create',
      'material.update',
      'material.delete',
    ],
  },
  {
    name: 'supplier',
    permissions: [
      'supplier.view',
      'supplier.create',
      'supplier.update',
      'supplier.delete',
    ],
  },
  {
    name: 'stock_check',
    permissions: [
      'stock_check.view',
      'stock_check.create',
      'stock_check.update',
      'stock_check.delete',
    ],
  },
  {
    name: 'availability',
    permissions: ['availability.view', 'availability.update'],
  },
  {
    name: 'game',
    permissions: ['game.view', 'game.create', 'game.update', 'game.delete'],
  },
  {
    name: 'game_category',
    permissions: [
      'game_category.view',
      'game_category.create',
      'game_category.update',
      'game_category.delete',
    ],
  },
  {
    name: 'expense',
    permissions: [
      'expense.view',
      'expense.create',
      'expense.update',
      'expense.delete',
    ],
  },
  {
    name: 'wallet',
    permissions: [
      'wallet.view',
      'wallet.create',
      'wallet.update',
      'wallet.delete',
      'wallet.transfer',
    ],
  },
  {
    name: 'calculation',
    permissions: [
      'calculation.view',
      'calculation.create',
      'calculation.update',
      'calculation.delete',
      'calculation.complete',
    ],
  },
  {
    name: 'budget',
    permissions: [
      'budget.view',
      'budget.create',
      'budget.update',
      'budget.delete',
    ],
  },
  {
    name: 'kds_device',
    permissions: ['kds_device.view', 'kds_device.manage'],
  },
  {
    name: 'operational_hours',
    permissions: ['operational_hours.view', 'operational_hours.update'],
  },
] as const;

export type PermissionModule = (typeof permissionModules)[number];

export type Permission = PermissionModule['permissions'][number];

export const allPermissions: Permission[] = permissionModules.flatMap(
  ({ permissions }): Permission[] => [...permissions]
);
