import {
  ApiAvailabilityRepository,
  toSerializableProps,
} from '@gatherloop-pos/ui';
import { Availability, AvailabilityProps } from '@gatherloop-pos/ui/pos';
import { QueryClient } from '@tanstack/react-query';
import { GetServerSideProps } from 'next';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<AvailabilityProps> = withPageAccess('availability.view', async (ctx) => {
  const client = new QueryClient();
  const availabilityRepository = new ApiAvailabilityRepository(client);

  const products = await availabilityRepository.fetchAvailabilityList({
    headers: { Cookie: ctx.req.headers.cookie },
  });

  return {
    props: toSerializableProps({
      availabilityListParams: { products },
    }),
  };
});

export default Availability;
