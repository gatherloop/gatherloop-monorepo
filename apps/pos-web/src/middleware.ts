import { NextRequest, NextResponse } from 'next/server';

const REFRESH_BEFORE_EXPIRY_SECONDS = 30;

export const config = {
  matcher: '/((?!api/|_next/|.*\\..*).*)',
};

const parseCookieHeader = (header: string): Map<string, string> =>
  new Map(
    header
      .split(';')
      .map((cookie) => cookie.trim())
      .filter(Boolean)
      .map((cookie) => {
        const separator = cookie.indexOf('=');
        return [cookie.slice(0, separator), cookie.slice(separator + 1)];
      })
  );

const getSecondsUntilExpiry = (authorization: string): number => {
  try {
    const payload = authorization.split('.')[1];
    const { exp } = JSON.parse(
      atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    );
    return typeof exp === 'number' ? exp - Date.now() / 1000 : 0;
  } catch {
    return 0;
  }
};

const requestSession = async (refreshToken: string | undefined) => {
  const apiBaseUrl =
    process.env.API_INTERNAL_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL;
  try {
    return await fetch(`${apiBaseUrl}/auth/refresh`, {
      method: 'POST',
      headers: refreshToken ? { 'X-Refresh-Token': refreshToken } : {},
      cache: 'no-store',
    });
  } catch {
    return null;
  }
};

export async function middleware(request: NextRequest) {
  const cookies = parseCookieHeader(request.headers.get('cookie') ?? '');
  const authorization = cookies.get('Authorization');
  const refreshToken = cookies.get('RefreshToken');

  if (!authorization && !refreshToken) return NextResponse.next();
  if (
    authorization &&
    getSecondsUntilExpiry(authorization) > REFRESH_BEFORE_EXPIRY_SECONDS
  ) {
    return NextResponse.next();
  }

  const session = await requestSession(refreshToken);
  if (!session || (!session.ok && session.status !== 401)) {
    return NextResponse.next();
  }

  const setCookies = session.headers.getSetCookie();
  for (const setCookie of setCookies) {
    const [[name, value]] = parseCookieHeader(setCookie);
    if (value) {
      cookies.set(name, value);
    } else {
      cookies.delete(name);
    }
  }

  const headers = new Headers(request.headers);
  headers.set(
    'cookie',
    Array.from(cookies, ([name, value]) => `${name}=${value}`).join('; ')
  );

  const response = NextResponse.next({ request: { headers } });
  setCookies.forEach((setCookie) =>
    response.headers.append('set-cookie', setCookie)
  );
  return response;
}
