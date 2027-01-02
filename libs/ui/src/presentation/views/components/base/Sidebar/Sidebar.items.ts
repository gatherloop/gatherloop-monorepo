import {
  BookOpen,
  Box,
  Dices,
  DollarSign,
  LayoutDashboard,
  Settings,
  ShoppingCart,
} from '@tamagui/lucide-icons';
import { NamedExoticComponent } from 'react';
import { AccessRequirement, canAccess, UserInfo } from '../../../../../domain';

type MenuItem = {
  title: string;
  icon: NamedExoticComponent<{ size: string }>;
  path?: string;
  permission?: AccessRequirement;
  subItems?: {
    title: string;
    path: string;
    permission: AccessRequirement;
  }[];
};

const items: MenuItem[] = [
  {
    title: 'Dashboard',
    icon: LayoutDashboard,
    path: '/',
    permission: 'dashboard.view',
  },
  {
    title: 'Recipes',
    icon: BookOpen,
    path: '/recipes',
    permission: 'recipe.view',
  },
  {
    title: 'Sales',
    icon: ShoppingCart,
    subItems: [
      {
        title: 'Transactions',
        path: '/transactions',
        permission: 'transaction.view',
      },
      { title: 'Rentals', path: '/rentals', permission: 'rental.view' },
      { title: 'Coupons', path: '/coupons', permission: 'coupon.view' },
      { title: 'Tickets', path: '/tickets', permission: 'ticket.view' },
      { title: 'Tables', path: '/tables', permission: 'table.view' },
    ],
  },
  {
    title: 'Inventory',
    icon: Box,
    subItems: [
      { title: 'Categories', path: '/categories', permission: 'category.view' },
      { title: 'Tags', path: '/tags', permission: 'tag.view' },
      { title: 'Products', path: '/products', permission: 'product.view' },
      { title: 'Materials', path: '/materials', permission: 'material.view' },
      { title: 'Suppliers', path: '/suppliers', permission: 'supplier.view' },
      {
        title: 'Stock Checks',
        path: '/stock-checks',
        permission: 'stock_check.view',
      },
      {
        title: 'Availability',
        path: '/availability',
        permission: 'availability.view',
      },
    ],
  },
  {
    title: 'Board Games',
    icon: Dices,
    subItems: [
      { title: 'Games', path: '/games', permission: 'game.view' },
      {
        title: 'Game Categories',
        path: '/game-categories',
        permission: 'game_category.view',
      },
    ],
  },
  {
    title: 'Finance',
    icon: DollarSign,
    subItems: [
      { title: 'Expenses', path: '/expenses', permission: 'expense.view' },
      { title: 'Wallets', path: '/wallets', permission: 'wallet.view' },
      {
        title: 'Calculations',
        path: '/calculations',
        permission: 'calculation.view',
      },
      { title: 'Budgets', path: '/budgets', permission: 'budget.view' },
    ],
  },
  {
    title: 'Settings',
    icon: Settings,
    subItems: [
      {
        title: 'Operational Hours',
        path: '/operational-hours',
        permission: 'operational_hours.view',
      },
      { title: 'Users', path: '/users', permission: 'super_admin' },
      { title: 'Roles', path: '/roles', permission: 'super_admin' },
    ],
  },
];

export const getAccessibleItems = (userInfo: UserInfo | null): MenuItem[] =>
  items
    .filter(({ permission }) => !permission || canAccess(userInfo, permission))
    .map((item) =>
      item.subItems
        ? {
            ...item,
            subItems: item.subItems.filter(({ permission }) =>
              canAccess(userInfo, permission)
            ),
          }
        : item
    )
    .filter(({ subItems }) => subItems?.length !== 0);

export const getLandingPath = (userInfo: UserInfo | null): string | null =>
  getAccessibleItems(userInfo).flatMap(({ path, subItems }) =>
    path ? [path] : (subItems ?? []).map((subItem) => subItem.path)
  )[0] ?? null;
