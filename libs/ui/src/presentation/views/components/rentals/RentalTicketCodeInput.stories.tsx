import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { RentalTicketCodeInput } from './RentalTicketCodeInput';
import type { RentalCheckinForm } from '../../../../domain';
import { mockTickets, mockVariant } from '../../../../../.storybook/mocks/mockData';

const RentalTicketCodeInputStory = ({ code }: { code: string }) => {
  const form = useForm<RentalCheckinForm>({
    defaultValues: {
      name: '',
      checkinAt: null,
      rentals: [{ code, variant: mockVariant }],
    },
  });
  return (
    <FormProvider {...form}>
      <RentalTicketCodeInput name="rentals.0.code" tickets={mockTickets} />
    </FormProvider>
  );
};

const meta: Meta<typeof RentalTicketCodeInputStory> = {
  title: 'Components/Rentals/RentalTicketCodeInput',
  component: RentalTicketCodeInputStory,
  args: {
    code: '',
  },
};

export default meta;
type Story = StoryObj<typeof RentalTicketCodeInputStory>;

export const Empty: Story = {};

export const NameSuggestions: Story = {
  args: { code: 'Ticket' },
};

export const ExactCode: Story = {
  args: { code: mockTickets[0].code },
};

export const Unregistered: Story = {
  args: { code: '0xDEADBEEF' },
};
