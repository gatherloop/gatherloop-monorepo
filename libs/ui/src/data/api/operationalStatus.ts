// eslint-disable-next-line @nx/enforce-module-boundaries
import { publicOperationalStatusFind } from '../../../../api-contract/src';
import { OperationalStatusRepository } from '../../domain/repositories/operationalStatus';
import { toOperationalStatus } from './operationalHours.transformer';

export class ApiOperationalStatusRepository
  implements OperationalStatusRepository
{
  fetchOperationalStatus: OperationalStatusRepository['fetchOperationalStatus'] =
    () => {
      return publicOperationalStatusFind({ withCredentials: false }).then(
        ({ data }) => toOperationalStatus(data)
      );
    };
}
