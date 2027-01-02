import { Permission, PermissionModule } from '../../../../domain';

type ModuleName = PermissionModule['name'];

export const moduleLabels: Record<ModuleName, string> = {
  dashboard: 'Dashboard',
  transaction: 'Transactions',
  rental: 'Rentals',
  coupon: 'Coupons',
  ticket: 'Tickets',
  table: 'Tables',
  category: 'Categories',
  tag: 'Tags',
  product: 'Products',
  recipe: 'Recipes',
  material: 'Materials',
  supplier: 'Suppliers',
  stock_check: 'Stock Checks',
  availability: 'Availability',
  game: 'Games',
  game_category: 'Game Categories',
  expense: 'Expenses',
  wallet: 'Wallets',
  calculation: 'Calculations',
  budget: 'Budgets',
  kds_device: 'Kitchen Displays',
  operational_hours: 'Operational Hours',
};

export const moduleDescriptions: Partial<Record<ModuleName, string>> = {
  product: 'Selling works without this. Update also covers variants.',
  stock_check: 'View includes the purchase list.',
  kds_device: 'Used by the kitchen display app.',
  operational_hours: 'Decides when the order app accepts payments.',
};

const specialLabels: Partial<Record<Permission, string>> = {
  'transaction.complete': 'Mark as ready',
  'transaction.uncomplete': 'Mark as preparing',
  'rental.checkin': 'Check in',
  'rental.checkout': 'Check out',
  'tag.assign': 'Assign products',
};

export const getPermissionLabel = (permission: Permission): string => {
  const action = permission.split('.')[1].replace(/_/g, ' ');
  return (
    specialLabels[permission] ??
    action.charAt(0).toUpperCase() + action.slice(1)
  );
};
