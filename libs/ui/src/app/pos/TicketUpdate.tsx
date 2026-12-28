import {
  ApiAuthRepository,
  ApiTicketRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  TicketUpdateParams,
  TicketUpdateUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { TicketUpdateHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export type TicketUpdateProps = {
  ticketUpdateParams: TicketUpdateParams;
};

export function TicketUpdate({ ticketUpdateParams }: TicketUpdateProps) {
  const client = new QueryClient();
  const ticketRepository = new ApiTicketRepository(client);
  const authRepository = new ApiAuthRepository();

  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );
  const ticketUpdateUsecase = new TicketUpdateUsecase(
    ticketRepository,
    ticketUpdateParams
  );

  return (
    <TicketUpdateHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      ticketUpdateUsecase={ticketUpdateUsecase}
    />
  );
}
