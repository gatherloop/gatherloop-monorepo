import type { Meta, StoryObj } from '@storybook/react';
import { ClosedNotice } from './ClosedNotice';

const meta: Meta<typeof ClosedNotice> = {
  title: 'Components/OperationalHours/ClosedNotice',
  component: ClosedNotice,
  args: { nextOpeningLabel: 'besok pukul 10:00' },
};

export default meta;
type Story = StoryObj<typeof ClosedNotice>;

export const Default: Story = {};

export const WithoutNextOpening: Story = { args: { nextOpeningLabel: null } };
