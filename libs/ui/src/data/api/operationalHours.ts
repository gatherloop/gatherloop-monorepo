import { QueryClient } from '@tanstack/react-query';
// eslint-disable-next-line @nx/enforce-module-boundaries
import {
  operationalHoursFind,
  operationalHoursFindQueryKey,
  operationalHoursUpdate,
} from '../../../../api-contract/src';
import { OperationalHoursRepository } from '../../domain';
import { RequestConfig } from '@kubb/swagger-client/client';
import {
  toApiOperationalHours,
  toOperationalHours,
} from './operationalHours.transformer';

export class ApiOperationalHoursRepository
  implements OperationalHoursRepository
{
  client: QueryClient;

  constructor(client: QueryClient) {
    this.client = client;
  }

  fetchOperationalHours = (options?: Partial<RequestConfig>) => {
    return this.client
      .fetchQuery({
        queryKey: operationalHoursFindQueryKey(),
        queryFn: () => operationalHoursFind(options),
      })
      .then(({ data }) => toOperationalHours(data));
  };

  updateOperationalHours: OperationalHoursRepository['updateOperationalHours'] =
    (formValues) => {
      return operationalHoursUpdate(toApiOperationalHours(formValues)).then(
        ({ data }) => toOperationalHours(data)
      );
    };
}
