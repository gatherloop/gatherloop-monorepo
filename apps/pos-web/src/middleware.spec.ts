/** @jest-environment node */
import { NextRequest } from 'next/server';
import { middleware } from './middleware';

const createAuthorization = (claims: object) =>
  `"Bearer header.${Buffer.from(JSON.stringify(claims)).toString(
    'base64url'
  )}.signature"`;

const secondsFromNow = (seconds: number) =>
  Math.floor(Date.now() / 1000) + seconds;

const fresh = createAuthorization({ exp: secondsFromNow(300) });
const expired = createAuthorization({ exp: secondsFromNow(-1) });
const withoutExpiry = createAuthorization({ id: 1 });

const mockFetch = jest.fn();

const mockApiResponse = (status: number, setCookies: string[] = []) => {
  const headers = new Headers();
  setCookies.forEach((cookie) => headers.append('set-cookie', cookie));
  mockFetch.mockResolvedValue(new Response(null, { status, headers }));
};

const run = (cookie: string) =>
  middleware(
    new NextRequest('http://pos.test/products', { headers: { cookie } })
  );

const getForwardedCookie = (response: Response) =>
  response.headers.get('x-middleware-request-cookie');

describe('middleware', () => {
  beforeEach(() => {
    mockFetch.mockReset();
    global.fetch = mockFetch;
    process.env.NEXT_PUBLIC_API_BASE_URL = 'http://api.test';
  });

  it.each([
    ['nobody is logged in', 'theme=dark'],
    ['the access token is still valid', `Authorization=${fresh}; RefreshToken=r`],
  ])('does not call the API when %s', async (_, cookie) => {
    await run(cookie);

    expect(mockFetch).not.toHaveBeenCalled();
  });

  it.each([
    ['expired', `Authorization=${expired}; RefreshToken=r; theme=dark`],
    ['issued without expiry', `Authorization=${withoutExpiry}; RefreshToken=r; theme=dark`],
    ['missing', 'RefreshToken=r; theme=dark'],
  ])(
    'gives the page and the browser a new session when the access token is %s',
    async (_, cookie) => {
      const setCookies = [
        `Authorization=${fresh}; Path=/; HttpOnly`,
        'RefreshToken=r; Path=/; HttpOnly',
      ];
      mockApiResponse(200, setCookies);

      const response = await run(cookie);

      expect(mockFetch).toHaveBeenCalledWith(
        'http://api.test/auth/refresh',
        expect.objectContaining({
          method: 'POST',
          headers: { 'X-Refresh-Token': 'r' },
        })
      );
      const forwarded = getForwardedCookie(response);
      expect(forwarded).toContain(`Authorization=${fresh}`);
      expect(forwarded).toContain('RefreshToken=r');
      expect(forwarded).toContain('theme=dark');
      expect(response.headers.getSetCookie()).toEqual(setCookies);
    }
  );

  it('logs out when the API rejects the refresh token', async () => {
    const setCookies = ['Authorization=; Path=/', 'RefreshToken=; Path=/'];
    mockApiResponse(401, setCookies);

    const response = await run(
      `Authorization=${expired}; RefreshToken=r; theme=dark`
    );

    expect(getForwardedCookie(response)).toBe('theme=dark');
    expect(response.headers.getSetCookie()).toEqual(setCookies);
  });

  it.each([404, 500])(
    'keeps the session when the API answers %s',
    async (status) => {
      mockApiResponse(status);

      const response = await run(`Authorization=${expired}; RefreshToken=r`);

      expect(getForwardedCookie(response)).toBeNull();
      expect(response.headers.getSetCookie()).toEqual([]);
    }
  );

  it('keeps the session when the API is unreachable', async () => {
    mockFetch.mockRejectedValue(new Error('unreachable'));

    const response = await run(`Authorization=${expired}; RefreshToken=r`);

    expect(getForwardedCookie(response)).toBeNull();
  });
});
