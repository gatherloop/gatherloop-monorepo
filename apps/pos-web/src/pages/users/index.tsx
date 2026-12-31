import { ApiUserRepository } from '@gatherloop-pos/ui';
import { UserList, UserListProps } from '@gatherloop-pos/ui/pos';
import { QueryClient } from '@tanstack/react-query';
import { GetServerSideProps } from 'next';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<UserListProps> =
  withPageAccess('super_admin', async (ctx) => {
    const client = new QueryClient();
    const userRepository = new ApiUserRepository(client);
    const users = await userRepository.fetchUserList({
      headers: { Cookie: ctx.req.headers.cookie },
    });

    return { props: { userListParams: { users } } };
  });

export default UserList;
