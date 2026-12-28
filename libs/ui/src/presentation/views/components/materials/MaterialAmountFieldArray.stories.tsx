import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import React from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { MaterialAmountFieldArray } from './MaterialAmountFieldArray';
import { MaterialList } from './MaterialList';
import type { MaterialAmountForm } from '../../../../domain';
import { mockMaterials } from '../../../../../.storybook/mocks/mockData';

const MaterialAmountFieldArrayStory = ({
  materials,
  description,
}: {
  materials: MaterialAmountForm[];
  description?: string;
}) => {
  const form = useForm<{ materials: MaterialAmountForm[] }>({
    defaultValues: { materials },
  });
  return (
    <FormProvider {...form}>
      <MaterialAmountFieldArray
        title="Shared Materials"
        description={description}
        sheetDescription="Tap a material to add it to this product"
        MaterialList={(onAddMaterial) => (
          <MaterialList
            currentPage={1}
            itemPerPage={10}
            onPageChange={fn()}
            onRetryButtonPress={fn()}
            onSearchValueChange={fn()}
            searchValue=""
            totalItem={mockMaterials.length}
            variant={{ type: 'loaded', items: mockMaterials }}
            onItemPress={onAddMaterial}
          />
        )}
      />
    </FormProvider>
  );
};

const meta: Meta<typeof MaterialAmountFieldArrayStory> = {
  title: 'Components/Materials/MaterialAmountFieldArray',
  component: MaterialAmountFieldArrayStory,
  args: {
    materials: [],
  },
};

export default meta;
type Story = StoryObj<typeof MaterialAmountFieldArrayStory>;

export const Empty: Story = {};

export const WithMaterials: Story = {
  args: {
    materials: mockMaterials.slice(0, 3).map((material, index) => ({
      id: index + 1,
      materialId: material.id,
      amount: (index + 1) * 5,
      material,
    })),
  },
};

export const WithDescription: Story = {
  args: {
    ...WithMaterials.args,
    description:
      'Used by every variant of this product. Put materials that only some variants need on those variants. Listing a shared material on a variant changes its amount for that variant.',
  },
};
