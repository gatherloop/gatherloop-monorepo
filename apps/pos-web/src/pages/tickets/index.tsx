import { ApiTicketRepository } from '@gatherloop-pos/ui';
import {
  TicketList,
  TicketListProps,
} from '@gatherloop-pos/ui/pos';
import { GetServerSideProps } from 'next';
import { QueryClient } from '@tanstack/react-query';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<TicketListProps> = withPageAccess('ticket.view', async (ctx) => {
  const client = new QueryClient();
  const ticketRepository = new ApiTicketRepository(client);
  const tickets = await ticketRepository.fetchTicketList({
    headers: { Cookie: ctx.req.headers.cookie },
  });

  return {
    props: { ticketListParams: { tickets } },
  };
});

export default TicketList;
