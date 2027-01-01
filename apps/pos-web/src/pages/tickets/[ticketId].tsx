import { ApiTicketRepository } from '@gatherloop-pos/ui';
import {
  TicketUpdate,
  TicketUpdateProps,
} from '@gatherloop-pos/ui/pos';
import { GetServerSideProps } from 'next';
import { QueryClient } from '@tanstack/react-query';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<
  TicketUpdateProps,
  { ticketId: string }
> = withPageAccess('ticket.update', async (ctx) => {
  const client = new QueryClient();
  const ticketRepository = new ApiTicketRepository(client);
  const ticketId = parseInt(ctx.params?.ticketId ?? '');
  const ticket = await ticketRepository.fetchTicketById(ticketId, {
    headers: { Cookie: ctx.req.headers.cookie },
  });

  return {
    props: { ticketUpdateParams: { ticket, ticketId } },
  };
});

export default TicketUpdate;
