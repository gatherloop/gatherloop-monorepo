import {
  AccessRequirement,
  canAccess,
  parseUserInfo,
  UserInfo,
} from '@gatherloop-pos/ui';
import { getLandingPath } from '@gatherloop-pos/ui/pos';
import { GetServerSideProps } from 'next';
import { ParsedUrlQuery } from 'querystring';

const NO_ACCESS_PATH = '/no-access';

const redirectTo = (destination: string) => ({
  redirect: { destination, permanent: false },
});

const getUserInfo = (cookie: string | undefined): UserInfo | null =>
  parseUserInfo(Buffer.from(cookie ?? '', 'base64url').toString('utf-8'));

const isForbidden = (error: unknown): boolean =>
  (error as { response?: { status?: number } })?.response?.status === 403;

export const withPageAccess =
  <Props extends { [key: string]: unknown }, Params extends ParsedUrlQuery>(
    permission: AccessRequirement | null,
    getProps: GetServerSideProps<Props, Params>
  ): GetServerSideProps<Props, Params> =>
  async (ctx) => {
    if (!ctx.req.headers.cookie?.includes('Authorization')) {
      return redirectTo(
        `/auth/login?redirect_to=${encodeURIComponent(ctx.resolvedUrl)}`
      );
    }

    const userInfo = getUserInfo(ctx.req.cookies['UserInfo']);
    if (permission && !canAccess(userInfo, permission)) {
      const isHome = ctx.resolvedUrl.split('?')[0] === '/';
      return redirectTo((isHome && getLandingPath(userInfo)) || NO_ACCESS_PATH);
    }

    try {
      const result = await getProps(ctx);
      if (!('props' in result)) return result;
      return { props: { ...(await result.props), userInfo } };
    } catch (error) {
      if (isForbidden(error)) return redirectTo(NO_ACCESS_PATH);
      throw error;
    }
  };
