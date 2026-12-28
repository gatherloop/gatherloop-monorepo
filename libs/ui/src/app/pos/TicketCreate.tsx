import {
  ApiAuthRepository,
  ApiTicketRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  TicketCreateUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { TicketCreateHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export function TicketCreate() {
  const client = new QueryClient();
  const ticketRepository = new ApiTicketRepository(client);
  const authRepository = new ApiAuthRepository();

  const ticketCreateUsecase = new TicketCreateUsecase(ticketRepository);
  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );

  return (
    <TicketCreateHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      ticketCreateUsecase={ticketCreateUsecase}
    />
  );
}
