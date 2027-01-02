import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { OperationalHoursScreen } from './OperationalHoursScreen';

const meta: Meta<typeof OperationalHoursScreen> = {
  title: 'Screens/POS/OperationalHoursScreen',
  component: OperationalHoursScreen,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof OperationalHoursScreen>;

export const Default: Story = {
  args: {
    formKey: 0,
    variant: { type: 'loaded' },
    defaultValues: {
      timezone: 'Asia/Jakarta',
      weeklyHours: [1, 2, 3, 4, 5, 6, 0].map((weekday) => ({
        weekday,
        isClosed: weekday === 1,
        openTime: '10:00',
        closeTime: '22:00',
      })),
      specialDates: [
        {
          date: '2027-08-17',
          note: 'Independence Day',
          isClosed: true,
          openTime: '00:00',
          closeTime: '24:00',
        },
      ],
    },
    status: {
      isOpen: true,
      currentDate: '2027-01-01',
      currentTime: '12:00',
      closeTime: '22:00',
      nextOpening: null,
    },
    onSubmit: fn(),
    isSubmitDisabled: false,
    isSubmitting: false,
    onLogoutPress: fn(),
    currentProfile: null,
  },
};

export const CurrentlyClosed: Story = {
  args: {
    ...Default.args,
    status: {
      isOpen: false,
      currentDate: '2027-01-01',
      currentTime: '23:10',
      closeTime: null,
      nextOpening: { date: '2027-01-02', time: '10:00' },
    },
  },
};

export const ReadOnly: Story = {
  args: { ...Default.args, onSubmit: undefined },
};

export const Loading: Story = {
  args: { ...Default.args, variant: { type: 'loading' } },
};
