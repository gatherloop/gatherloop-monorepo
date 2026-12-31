import { ApiTableRepository } from '@gatherloop-pos/ui';
import {
  TableList,
  TableListProps,
} from '@gatherloop-pos/ui/pos';
import { GetServerSideProps } from 'next';
import { QueryClient } from '@tanstack/react-query';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<TableListProps> = withPageAccess('table.view', async (ctx) => {
  const client = new QueryClient();
  const tableRepository = new ApiTableRepository(client);
  const tables = await tableRepository.fetchTableList({
    headers: { Cookie: ctx.req.headers.cookie },
  });

  return {
    props: { tableListParams: { tables } },
  };
});

export default TableList;
