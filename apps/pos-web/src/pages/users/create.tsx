import { ApiRoleRepository } from '@gatherloop-pos/ui';
import { UserCreate, UserCreateProps } from '@gatherloop-pos/ui/pos';
import { QueryClient } from '@tanstack/react-query';
import { GetServerSideProps } from 'next';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<UserCreateProps> =
  withPageAccess('super_admin', async (ctx) => {
    const roleRepository = new ApiRoleRepository(new QueryClient());
    const roles = await roleRepository.fetchRoleList({
      headers: { Cookie: ctx.req.headers.cookie },
    });

    return { props: { userCreateParams: { roles } } };
  });

export default UserCreate;
