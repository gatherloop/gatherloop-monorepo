import React from 'react';
import { act } from '@testing-library/react';
import { StockCheckListHandler } from './StockCheckListHandler';
import {
  MockAuthRepository,
  MockProfileRepository,
  MockStockCheckListQueryRepository,
  MockStockCheckRepository,
} from '../../../data/mock';
import {
  AuthLogoutUsecase,
  Permission,
  ProfileFindUsecase,
  StockCheckDeleteUsecase,
  StockCheckListUsecase,
} from '../../../domain';
import { flushPromises } from '../../../utils/testUtils';
import { getShownActions, renderWithPermissions } from '../permissionTestUtils';

jest.mock('solito/router', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
}));

jest.mock('@tamagui/toast', () => ({
  useToastController: () => ({ show: jest.fn() }),
}));

const createProps = () => {
  const stockCheckRepo = new MockStockCheckRepository();
  return {
    authLogoutUsecase: new AuthLogoutUsecase(new MockAuthRepository()),
    profileFindUsecase: new ProfileFindUsecase(new MockProfileRepository()),
    stockCheckListUsecase: new StockCheckListUsecase(
      stockCheckRepo,
      new MockStockCheckListQueryRepository(),
      { stockChecks: [], totalItem: 0 }
    ),
    stockCheckDeleteUsecase: new StockCheckDeleteUsecase(stockCheckRepo),
  };
};

describe('StockCheckListHandler', () => {
  describe('role permissions', () => {
    it.each<[Permission, string[]]>([
      ['stock_check.view', ['View Purchase List']],
      ['stock_check.create', ['/stock-checks/create', 'View Purchase List']],
      ['stock_check.update', ['View', 'Edit', 'View Purchase List']],
      ['stock_check.delete', ['View Purchase List', 'Delete']],
    ])('with %s shows the actions %j', async (permission, actions) => {
      renderWithPermissions(<StockCheckListHandler {...createProps()} />, [
        'stock_check.view',
        permission,
      ]);
      await act(async () => {
        await flushPromises();
      });

      expect(
        getShownActions(['View', 'Edit', 'View Purchase List', 'Delete'])
      ).toEqual(actions);
    });
  });
});
