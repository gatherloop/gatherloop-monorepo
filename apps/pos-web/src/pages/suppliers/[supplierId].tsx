import { ApiSupplierRepository } from '@gatherloop-pos/ui';
import {
  SupplierUpdate,
  SupplierUpdateProps,
} from '@gatherloop-pos/ui/pos';
import { GetServerSideProps } from 'next';
import { QueryClient } from '@tanstack/react-query';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<
  SupplierUpdateProps,
  { supplierId: string }
> = withPageAccess('supplier.update', async (ctx) => {
  const client = new QueryClient();
  const supplierRepository = new ApiSupplierRepository(client);

  const supplierId = parseInt(ctx.params?.supplierId ?? '');
  const supplier = await supplierRepository.fetchSupplierById(supplierId, {
    headers: { Cookie: ctx.req.headers.cookie },
  });

  return { props: { supplierUpdateParams: { supplier, supplierId } } };
});

export default SupplierUpdate;
