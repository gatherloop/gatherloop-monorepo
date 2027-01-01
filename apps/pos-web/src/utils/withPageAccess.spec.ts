/** @jest-environment node */
import { GetServerSidePropsContext } from 'next';
import { withPageAccess } from './withPageAccess';

jest.mock('@gatherloop-pos/ui', () =>
  jest.requireActual('../../../../libs/ui/src/domain/entities/UserInfo')
);
jest.mock('@gatherloop-pos/ui/pos', () => ({
  getLandingPath: ({ permissions }: { permissions: string[] }) =>
    permissions.includes('rental.view') ? '/rentals' : null,
}));

const createContext = (
  resolvedUrl: string,
  permissions?: string[]
): GetServerSidePropsContext => {
  const userInfo =
    permissions &&
    Buffer.from(
      JSON.stringify({
        id: 1,
        username: 'kasir',
        name: 'Kasir ☕',
        role: { id: 2, name: 'Cashier', isSuperAdmin: false },
        permissions,
      })
    ).toString('base64url');
  return {
    resolvedUrl,
    req: {
      headers: { cookie: 'Authorization=token' },
      cookies: userInfo ? { UserInfo: userInfo } : {},
    },
  } as unknown as GetServerSidePropsContext;
};

const redirect = (destination: string) => ({
  redirect: { destination, permanent: false },
});

describe('withPageAccess', () => {
  const getProps = jest.fn();
  const page = withPageAccess('product.view', getProps);

  beforeEach(() => {
    getProps.mockReset().mockResolvedValue({ props: { products: [] } });
  });

  it('asks for a login and remembers the page', async () => {
    const ctx = createContext('/products?page=2');
    ctx.req.headers.cookie = 'theme=dark';

    await expect(page(ctx)).resolves.toEqual(
      redirect('/auth/login?redirect_to=%2Fproducts%3Fpage%3D2')
    );
  });

  it('passes the user info to an allowed page', async () => {
    await expect(
      page(createContext('/products', ['product.view']))
    ).resolves.toEqual({
      props: {
        products: [],
        userInfo: expect.objectContaining({
          name: 'Kasir ☕',
          permissions: ['product.view'],
        }),
      },
    });
  });

  it('never loads the data of a blocked page', async () => {
    await expect(
      page(createContext('/products', ['rental.view']))
    ).resolves.toEqual(redirect('/no-access'));
    expect(getProps).not.toHaveBeenCalled();
  });

  it('replaces a blocked home page with the first accessible page', async () => {
    const home = withPageAccess('dashboard.view', getProps);

    await expect(
      home(createContext('/?preset=today', ['rental.view']))
    ).resolves.toEqual(redirect('/rentals'));
    await expect(home(createContext('/', []))).resolves.toEqual(
      redirect('/no-access')
    );
  });

  it('leaves the decision to the API without user info', async () => {
    await expect(page(createContext('/products'))).resolves.toEqual({
      props: { products: [], userInfo: null },
    });

    getProps.mockRejectedValue({ response: { status: 403 } });
    await expect(page(createContext('/products'))).resolves.toEqual(
      redirect('/no-access')
    );
  });

  it('does not hide other errors', async () => {
    const error = { response: { status: 500 } };
    getProps.mockRejectedValue(error);

    await expect(page(createContext('/products'))).rejects.toBe(error);
  });
});
