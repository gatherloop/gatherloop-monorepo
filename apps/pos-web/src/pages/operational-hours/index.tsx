import { ApiOperationalHoursRepository } from '@gatherloop-pos/ui';
import {
  OperationalHours,
  OperationalHoursProps,
} from '@gatherloop-pos/ui/pos';
import { QueryClient } from '@tanstack/react-query';
import { GetServerSideProps } from 'next';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<OperationalHoursProps> =
  withPageAccess('operational_hours.view', async (ctx) => {
    const operationalHoursRepository = new ApiOperationalHoursRepository(
      new QueryClient()
    );

    const operationalHours =
      await operationalHoursRepository.fetchOperationalHours({
        headers: { Cookie: ctx.req.headers.cookie },
      });

    return { props: { operationalHoursUpdateParams: { operationalHours } } };
  });

export default OperationalHours;
