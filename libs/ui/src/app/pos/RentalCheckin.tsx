import {
  ApiAuthRepository,
  ApiVariantRepository,
  ApiRentalRepository,
  ApiProductRepository,
  ApiTicketRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  RentalCheckinUsecase,
  TransactionItemSelectUsecase,
  TransactionItemSelectParams,
  TicketListUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { RentalCheckinHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export type RentalCheckinProps = {
  transactionItemSelectParams: TransactionItemSelectParams;
};

export function RentalCheckin({
  transactionItemSelectParams,
}: RentalCheckinProps) {
  const client = new QueryClient();
  const rentalRepository = new ApiRentalRepository(client);
  const variantRepository = new ApiVariantRepository(client);
  const productRepository = new ApiProductRepository(client);
  const ticketRepository = new ApiTicketRepository(client);
  const authRepository = new ApiAuthRepository();

  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );
  const rentalCheckinUsecase = new RentalCheckinUsecase(rentalRepository);
  const ticketListUsecase = new TicketListUsecase(ticketRepository, {
    tickets: [],
  });

  const transactionItemSelectUsecase = new TransactionItemSelectUsecase(
    productRepository,
    variantRepository,
    { ...transactionItemSelectParams, saleType: 'rental' }
  );

  return (
    <RentalCheckinHandler
      rentalCheckinUsecase={rentalCheckinUsecase}
      transactionItemSelectUsecase={transactionItemSelectUsecase}
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      ticketListUsecase={ticketListUsecase}
    />
  );
}
