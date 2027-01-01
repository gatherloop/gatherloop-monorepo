import { canAccess, parseUserInfo } from './UserInfo';

const cashier = {
  id: 1,
  username: 'kasir',
  name: 'Kasir ☕',
  role: { id: 2, name: 'Cashier', isSuperAdmin: false },
  permissions: ['transaction.view'],
};

describe('parseUserInfo', () => {
  it('drops permissions this version does not know', () => {
    expect(
      parseUserInfo(
        JSON.stringify({
          ...cashier,
          permissions: ['transaction.view', 'future.view'],
        })
      )
    ).toEqual(cashier);
  });

  it.each(['', 'not json', '{}', 'null'])('returns null for %p', (json) => {
    expect(parseUserInfo(json)).toBeNull();
  });
});

describe('canAccess', () => {
  const userInfo = parseUserInfo(JSON.stringify(cashier));

  it('allows only granted permissions', () => {
    expect(canAccess(userInfo, 'transaction.view')).toBe(true);
    expect(canAccess(userInfo, 'transaction.create')).toBe(false);
    expect(canAccess(userInfo, 'super_admin')).toBe(false);
  });

  it('allows a super admin everything', () => {
    const superAdmin = parseUserInfo(
      JSON.stringify({
        ...cashier,
        role: { ...cashier.role, isSuperAdmin: true },
        permissions: [],
      })
    );
    expect(canAccess(superAdmin, 'wallet.delete')).toBe(true);
    expect(canAccess(superAdmin, 'super_admin')).toBe(true);
  });

  it('hides nothing when the user is not known', () => {
    expect(canAccess(null, 'wallet.delete')).toBe(true);
  });
});
