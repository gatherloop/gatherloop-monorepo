import { TicketCreate } from '@gatherloop-pos/ui/pos';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps = withPageAccess(
  'ticket.create',
  async () => ({ props: {} })
);

export default TicketCreate;
