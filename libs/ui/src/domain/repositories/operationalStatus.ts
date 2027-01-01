import { OperationalStatus } from '../entities';

export interface OperationalStatusRepository {
  fetchOperationalStatus: () => Promise<OperationalStatus>;
}
