import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import React from 'react';
import { TransactionUpdateScreen } from './TransactionUpdateScreen';
import type { TransactionForm } from '../../../../domain';
import { mockProducts, mockTransaction, mockVariants, mockWallets } from '../../../../../.storybook/mocks/mockData';

const defaultValues: TransactionForm = {
  name: mockTransaction.name,
  pagerNumber: mockTransaction.pagerNumber,
  transactionItems: [],
  transactionCoupons: [],
};

const UpdateStory = () => {
  return (
    <TransactionUpdateScreen
      variant={{ type: 'loaded' }}
      defaultValues={defaultValues}
      onSubmit={fn()}
      isSubmitDisabled={false}
      isSubmitting={false}
      isSubmitSuccess={false}
      onLogoutPress={fn()}
      currentProfile={null}
      transactionItemSelect={{
        amount: 1,
        currentPage: 1,
        itemPerPage: 10,
        onAmountChange: fn(),
        onOptionValuesChange: fn(),
        onPageChange: fn(),
        onRetryButtonPress: fn(),
        onSearchValueChange: fn(),
        onSelectProduct: fn(),
        onSubmit: fn(),
        onUnselectProduct: fn(),
        products: mockProducts,
        searchValue: '',
        selectedOptionValues: [],
        selectedProductVariants: mockVariants,
        totalItem: mockProducts.length,
        variant: { type: 'loaded' },
      }}
      couponList={{
        onRetryButtonPress: fn(),
        variant: { type: 'empty' },
      }}
      transactionPayment={{
        isButtonDisabled: false,
        onCancel: fn(),
        isOpen: false,
        onSubmit: fn(),
        transactionTotal: 70000,
        walletSelectOptions: mockWallets.map((w) => ({ label: w.name, value: w })),
      }}
    />
  );
};

const meta: Meta<typeof TransactionUpdateScreen> = {
  title: 'Screens/POS/TransactionUpdateScreen',
  component: TransactionUpdateScreen,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof TransactionUpdateScreen>;

export const Default: Story = { render: () => <UpdateStory /> };
