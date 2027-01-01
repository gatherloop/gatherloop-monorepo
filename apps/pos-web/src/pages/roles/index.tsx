import { ApiRoleRepository } from '@gatherloop-pos/ui';
import {
  RoleList,
  RoleListProps,
} from '@gatherloop-pos/ui/pos';
import { QueryClient } from '@tanstack/react-query';
import { GetServerSideProps } from 'next';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<RoleListProps> = withPageAccess('super_admin', async (ctx) => {
  const client = new QueryClient();
  const roleRepository = new ApiRoleRepository(client);
  const roles = await roleRepository.fetchRoleList({
    headers: { Cookie: ctx.req.headers.cookie },
  });

  return { props: { roleListParams: { roles } } };
});

export default RoleList;
