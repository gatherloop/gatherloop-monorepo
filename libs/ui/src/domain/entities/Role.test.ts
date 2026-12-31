import { permissionModules } from './Permission';
import { setModuleAccess, setPermissionAccess } from './Role';

const wallet = permissionModules.find(({ name }) => name === 'wallet');

describe('permissionModules', () => {
  it('starts every module with its view permission', () => {
    permissionModules.forEach(({ name, permissions }) =>
      expect(permissions[0]).toBe(`${name}.view`)
    );
  });
});

describe('setModuleAccess', () => {
  it('grants or removes the whole module and leaves the others alone', () => {
    if (!wallet) throw new Error('wallet module is missing');

    const granted = setModuleAccess(['budget.view'], wallet, true);
    expect(granted).toEqual([...wallet.permissions, 'budget.view']);
    expect(setModuleAccess(granted, wallet, false)).toEqual(['budget.view']);
  });
});

describe('setPermissionAccess', () => {
  it('grants view together with any action', () => {
    expect(setPermissionAccess([], 'product.create', true)).toEqual([
      'product.view',
      'product.create',
    ]);
  });

  it('removes only the given action', () => {
    expect(
      setPermissionAccess(
        ['product.view', 'product.create', 'product.update'],
        'product.create',
        false
      )
    ).toEqual(['product.view', 'product.update']);
  });

  it('removes the whole module together with view', () => {
    expect(
      setPermissionAccess(
        ['product.view', 'product.create', 'recipe.view'],
        'product.view',
        false
      )
    ).toEqual(['recipe.view']);
  });
});
