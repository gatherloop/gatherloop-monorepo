import { AuthLogin, AuthLoginProps } from '@gatherloop-pos/ui/pos';
import { GetServerSideProps } from 'next';

export const getServerSideProps: GetServerSideProps<AuthLoginProps> = async (
  ctx
) => {
  const isLoggedIn = ctx.req.headers.cookie?.includes('Authorization');
  const redirectToQuery = ctx.query.redirect_to;
  const redirectTo =
    typeof redirectToQuery === 'string' && /^\/(?![/\\])/.test(redirectToQuery)
      ? redirectToQuery
      : '/';
  return {
    props: { redirectTo },
    redirect: isLoggedIn ? { destination: redirectTo } : undefined,
  };
};

export default AuthLogin;
