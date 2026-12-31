import { ApiRoleRepository, ApiUserRepository } from '@gatherloop-pos/ui';
import { UserUpdate, UserUpdateProps } from '@gatherloop-pos/ui/pos';
import { QueryClient } from '@tanstack/react-query';
import { GetServerSideProps } from 'next';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<
  UserUpdateProps,
  { userId: string }
> = withPageAccess('super_admin', async (ctx) => {
  const client = new QueryClient();
  const options = { headers: { Cookie: ctx.req.headers.cookie } };
  const userId = parseInt(ctx.params?.userId ?? '');
  const [user, roles] = await Promise.all([
    new ApiUserRepository(client).fetchUserById(userId, options),
    new ApiRoleRepository(client).fetchRoleList(options),
  ]);

  return { props: { userUpdateParams: { userId, user, roles } } };
});

export default UserUpdate;
