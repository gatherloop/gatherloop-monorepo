import React from 'react';
import { screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TransactionListHandler } from './TransactionListHandler';
import {
  MockAuthRepository,
  MockTransactionRepository,
  MockTransactionListQueryRepository,
  MockWalletRepository,
  MockProfileRepository,
} from '../../../data/mock';
import {
  AuthLogoutUsecase,
  TransactionCompleteUsecase,
  TransactionDeleteUsecase,
  TransactionListUsecase,
  TransactionPayUsecase,
  TransactionUnpayUsecase,
  TransactionVerificationUsecase,
  ProfileFindUsecase,
  Permission,
} from '../../../domain';
import { flushPromises } from '../../../utils/testUtils';
import { getShownActions, renderWithPermissions } from '../permissionTestUtils';

const mockRouterPush = jest.fn();
jest.mock('solito/router', () => ({
  useRouter: () => ({
    push: mockRouterPush,
    replace: jest.fn(),
    back: jest.fn(),
  }),
}));

jest.mock('@tamagui/toast', () => ({
  useToastController: () => ({ show: jest.fn() }),
}));

const createProps = (transactionRepo: MockTransactionRepository) => ({
  authLogoutUsecase: new AuthLogoutUsecase(new MockAuthRepository()),
  profileFindUsecase: new ProfileFindUsecase(new MockProfileRepository()),
  transactionListUsecase: new TransactionListUsecase(
    transactionRepo,
    new MockTransactionListQueryRepository(),
    new MockWalletRepository(),
    { transactions: [], totalItem: 0, wallets: [] }
  ),
  transactionDeleteUsecase: new TransactionDeleteUsecase(transactionRepo),
  transactionPayUsecase: new TransactionPayUsecase(
    transactionRepo,
    new MockWalletRepository(),
    { wallets: [] }
  ),
  transactionUnpayUsecase: new TransactionUnpayUsecase(transactionRepo),
  transactionCompleteUsecase: new TransactionCompleteUsecase(transactionRepo),
  transactionVerificationUsecase: new TransactionVerificationUsecase(
    transactionRepo
  ),
});

const createTransactionRepo = () => {
  const transactionRepo = new MockTransactionRepository();
  const [transaction] = transactionRepo.transactions;
  const now = new Date().toISOString();
  transactionRepo.transactions = [
    { ...transaction, id: 1, name: 'Unpaid', source: 'pos', paidAt: null },
    {
      ...transaction,
      id: 2,
      name: 'Paid',
      source: 'pos',
      createdAt: now,
      paidAt: now,
    },
    {
      ...transaction,
      id: 3,
      name: 'Preparing order',
      source: 'order',
      createdAt: now,
      paidAt: now,
      completedAt: null,
    },
    {
      ...transaction,
      id: 4,
      name: 'Ready order',
      source: 'order',
      createdAt: now,
      paidAt: now,
      completedAt: now,
    },
    {
      ...transaction,
      id: 5,
      name: 'COD order',
      source: 'order',
      paidAt: null,
      paymentMethod: 'cod',
      paymentVerificationStatus: 'awaiting',
    },
  ];
  return transactionRepo;
};

const renderList = async (permissions: Permission[]) => {
  renderWithPermissions(
    <TransactionListHandler {...createProps(createTransactionRepo())} />,
    permissions
  );
  await act(async () => {
    await flushPromises();
  });
};

describe('TransactionListHandler role permissions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it.each<[Permission, string[]]>([
    ['transaction.view', []],
    ['transaction.create', ['/transactions/create']],
    ['transaction.update', ['Edit']],
    ['transaction.delete', ['Delete']],
    ['transaction.pay', ['Pay']],
    ['transaction.unpay', ['Unpay']],
    ['transaction.complete', ['Mark as Ready']],
    ['transaction.uncomplete', ['Mark as Preparing']],
    ['transaction.verify', ['Verify']],
  ])('with %s shows the actions %j', async (permission, actions) => {
    await renderList(['transaction.view', permission]);

    expect(
      getShownActions([
        'Edit',
        'Delete',
        'Pay',
        'Unpay',
        'Mark as Ready',
        'Mark as Preparing',
        'Verify',
      ])
    ).toEqual(actions);
  });

  it.each<[Permission, string]>([
    ['transaction.view', '/transactions/1/detail'],
    ['transaction.update', '/transactions/1'],
  ])('with %s opens an unpaid transaction at %s', async (permission, path) => {
    const user = userEvent.setup();
    await renderList(['transaction.view', permission]);

    await user.click(screen.getByRole('heading', { name: 'Unpaid' }));

    expect(mockRouterPush).toHaveBeenCalledWith(path);
  });
});
