import React from 'react';
import { render, screen, act, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RecipeDetailHandler } from './RecipeDetailHandler';
import {
  MockAuthRepository,
  MockMaterialRepository,
  MockVariantRepository,
  MockProfileRepository,
} from '../../../data/mock';
import {
  AuthLogoutUsecase,
  RecipeDetailUsecase,
  Variant,
  ProfileFindUsecase,
} from '../../../domain';
import { flushPromises } from '../../../utils/testUtils';

jest.mock('solito/router', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
}));

const createVariant = (overrides: Partial<Variant> = {}): Variant => {
  const variantRepo = new MockVariantRepository();
  const [coffee, milk, syrup] = new MockMaterialRepository().materials;
  const base = variantRepo.variants[0];
  return {
    ...base,
    id: 31,
    name: 'Es Kopi Susu Large',
    price: 30000,
    values: [
      {
        id: 1,
        variantId: 31,
        optionValueId: 5,
        optionValue: { id: 5, name: 'Large' },
      },
    ],
    recipe: 'Add an extra shot for Large.',
    product: {
      ...base.product,
      name: 'Es Kopi Susu',
      recipe: 'Pull 2 shots, then pour milk over ice.',
      materials: [
        { id: 1, materialId: coffee.id, amount: 18, material: coffee },
        { id: 2, materialId: milk.id, amount: 150, material: milk },
      ],
    },
    materials: [
      { id: 3, materialId: milk.id, amount: 250, material: milk },
      { id: 4, materialId: syrup.id, amount: 15, material: syrup },
    ],
    ...overrides,
  };
};

const renderHandler = (
  variantRepo: MockVariantRepository,
  variant: Variant | null,
  variantId = 31
) =>
  render(
    <RecipeDetailHandler
      authLogoutUsecase={new AuthLogoutUsecase(new MockAuthRepository())}
      profileFindUsecase={new ProfileFindUsecase(new MockProfileRepository())}
      recipeDetailUsecase={
        new RecipeDetailUsecase(variantRepo, { variantId, variant })
      }
    />
  );

describe('RecipeDetailHandler', () => {
  it('should show the variant and product names with its option values', async () => {
    renderHandler(new MockVariantRepository(), createVariant());

    await act(async () => {
      await flushPromises();
    });

    expect(screen.getByText('Es Kopi Susu')).toBeTruthy();
    expect(
      screen.getByRole('heading', { name: 'Es Kopi Susu Large' })
    ).toBeTruthy();
    expect(screen.getByText('Large')).toBeTruthy();
  });

  it('should tag each material by where it comes from, using the variant amount for an override', async () => {
    renderHandler(new MockVariantRepository(), createVariant());

    await act(async () => {
      await flushPromises();
    });

    const coffee = within(screen.getByLabelText('Material 1'));
    expect(coffee.getByText('Product')).toBeTruthy();
    expect(coffee.getByText('18 gram')).toBeTruthy();

    const milk = within(screen.getByLabelText('Material 2'));
    expect(milk.getByText('Overrides product')).toBeTruthy();
    expect(milk.getByText('250 ml')).toBeTruthy();
    expect(milk.queryByText('150 ml')).toBeNull();

    const syrup = within(screen.getByLabelText('Material 3'));
    expect(syrup.getByText('Variant')).toBeTruthy();
  });

  it('should list each material once', async () => {
    renderHandler(new MockVariantRepository(), createVariant());

    await act(async () => {
      await flushPromises();
    });

    expect(screen.getAllByLabelText(/^Material \d$/)).toHaveLength(3);
  });

  it('should show the product recipe and then the variant recipe', async () => {
    renderHandler(new MockVariantRepository(), createVariant());

    await act(async () => {
      await flushPromises();
    });

    const productRecipe = screen.getByText(
      'Pull 2 shots, then pour milk over ice.'
    );
    const variantRecipe = screen.getByText('Add an extra shot for Large.');
    expect(
      screen.getByRole('heading', { name: 'Product Recipe' })
    ).toBeTruthy();
    expect(
      screen.getByRole('heading', { name: 'Variant Recipe' })
    ).toBeTruthy();
    expect(
      productRecipe.compareDocumentPosition(variantRecipe) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it('should say so when no recipe text or materials exist', async () => {
    const variant = createVariant({ recipe: '', materials: [] });
    renderHandler(new MockVariantRepository(), {
      ...variant,
      product: { ...variant.product, recipe: '', materials: [] },
    });

    await act(async () => {
      await flushPromises();
    });

    expect(screen.getByText('No materials yet.')).toBeTruthy();
    expect(screen.getByText('No recipe steps written yet.')).toBeTruthy();
    expect(
      screen.queryByRole('heading', { name: 'Product Recipe' })
    ).toBeNull();
  });

  it('should not show any price', async () => {
    renderHandler(new MockVariantRepository(), createVariant());

    await act(async () => {
      await flushPromises();
    });

    expect(screen.queryByText(/Rp\./)).toBeNull();
  });

  it('should fetch the variant when it was not preloaded', async () => {
    const variantRepo = new MockVariantRepository();
    renderHandler(variantRepo, null, variantRepo.variants[0].id);

    expect(screen.getByText('Fetching Recipe...')).toBeTruthy();

    await act(async () => {
      await flushPromises();
    });

    expect(
      screen.getByRole('heading', { name: variantRepo.variants[0].name })
    ).toBeTruthy();
  });

  it('should show the error state and refetch on retry', async () => {
    const user = userEvent.setup();
    const variantRepo = new MockVariantRepository();
    variantRepo.setShouldFail(true);
    renderHandler(variantRepo, null, variantRepo.variants[0].id);

    await act(async () => {
      await flushPromises();
    });

    expect(screen.getByText('Failed to Fetch Recipe')).toBeTruthy();

    variantRepo.setShouldFail(false);
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    await act(async () => {
      await flushPromises();
    });

    expect(
      screen.getByRole('heading', { name: variantRepo.variants[0].name })
    ).toBeTruthy();
  });
});
