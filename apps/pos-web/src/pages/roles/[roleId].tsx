import { ApiRoleRepository } from '@gatherloop-pos/ui';
import {
  RoleUpdate,
  RoleUpdateProps,
} from '@gatherloop-pos/ui/pos';
import { GetServerSideProps } from 'next';
import { QueryClient } from '@tanstack/react-query';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<
  RoleUpdateProps,
  { roleId: string }
> = withPageAccess('super_admin', async (ctx) => {
  const client = new QueryClient();
  const roleRepository = new ApiRoleRepository(client);
  const roleId = parseInt(ctx.params?.roleId ?? '');
  const role = await roleRepository.fetchRoleById(roleId, {
    headers: { Cookie: ctx.req.headers.cookie },
  });

  return {
    props: { roleUpdateParams: { role, roleId } },
  };
});

export default RoleUpdate;
