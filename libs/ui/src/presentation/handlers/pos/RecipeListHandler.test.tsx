import React from 'react';
import { render, screen, act, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RecipeListHandler } from './RecipeListHandler';
import {
  MockAuthRepository,
  MockVariantRepository,
  MockVariantListQueryRepository,
  MockProfileRepository,
} from '../../../data/mock';
import {
  AuthLogoutUsecase,
  VariantListUsecase,
  ProfileFindUsecase,
} from '../../../domain';
import { flushPromises } from '../../../utils/testUtils';

const mockRouterPush = jest.fn();
jest.mock('solito/router', () => ({
  useRouter: () => ({
    push: mockRouterPush,
    replace: jest.fn(),
    back: jest.fn(),
  }),
}));

const createVariantRepo = () => {
  const variantRepo = new MockVariantRepository();
  const [first, second] = variantRepo.variants;
  variantRepo.variants = [
    {
      ...first,
      id: 21,
      price: 25000,
      product: {
        ...first.product,
        id: 7,
        name: 'Es Kopi Susu',
        status: 'draft',
      },
    },
    {
      ...second,
      id: 22,
      price: 18000,
      product: { ...second.product, id: 8, name: 'Croissant' },
    },
  ];
  return variantRepo;
};

const renderHandler = (variantRepo: MockVariantRepository) =>
  render(
    <RecipeListHandler
      authLogoutUsecase={new AuthLogoutUsecase(new MockAuthRepository())}
      profileFindUsecase={new ProfileFindUsecase(new MockProfileRepository())}
      variantListUsecase={
        new VariantListUsecase(
          variantRepo,
          new MockVariantListQueryRepository(),
          { variants: [], totalItem: 0 }
        )
      }
    />
  );

describe('RecipeListHandler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should list every variant, drafts included, without prices', async () => {
    renderHandler(createVariantRepo());

    await act(async () => {
      await flushPromises();
    });

    expect(screen.getByRole('heading', { name: 'Recipes' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Es Kopi Susu' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Croissant' })).toBeTruthy();
    expect(screen.queryByText('Rp. 25.000')).toBeNull();
    expect(screen.queryByText('Rp. 18.000')).toBeNull();
  });

  it('should not offer edit or delete actions', async () => {
    renderHandler(createVariantRepo());

    await act(async () => {
      await flushPromises();
    });

    expect(screen.queryByText('Edit')).toBeNull();
    expect(screen.queryByText('Delete')).toBeNull();
  });

  it('should search by product name and show only the matching variants', async () => {
    const user = userEvent.setup();
    const variantRepo = createVariantRepo();
    const fetchVariantList = jest
      .spyOn(variantRepo, 'fetchVariantList')
      .mockImplementation(async ({ query }) => {
        const variants = variantRepo.variants.filter(({ name, product }) =>
          `${product.name} ${name}`.toLowerCase().includes(query.toLowerCase())
        );
        return { variants, totalItem: variants.length };
      });
    renderHandler(variantRepo);

    await act(async () => {
      await flushPromises();
    });

    await user.type(
      screen.getByPlaceholderText('Search by Product or Variant Name'),
      'kopi susu'
    );

    await waitFor(() =>
      expect(fetchVariantList).toHaveBeenLastCalledWith(
        expect.objectContaining({ query: 'kopi susu', page: 1 })
      )
    );
    await waitFor(() =>
      expect(screen.queryByRole('heading', { name: 'Croissant' })).toBeNull()
    );
    expect(screen.getByRole('heading', { name: 'Es Kopi Susu' })).toBeTruthy();
  });

  it('should open the recipe when a row is pressed', async () => {
    const user = userEvent.setup();
    renderHandler(createVariantRepo());

    await act(async () => {
      await flushPromises();
    });

    await user.click(screen.getByRole('heading', { name: 'Es Kopi Susu' }));

    expect(mockRouterPush).toHaveBeenCalledWith('/recipes/21');
  });

  it('should show the error state and refetch on retry', async () => {
    const user = userEvent.setup();
    const variantRepo = createVariantRepo();
    variantRepo.setShouldFail(true);
    renderHandler(variantRepo);

    await act(async () => {
      await flushPromises();
    });

    expect(screen.getByText('Failed to Fetch Variants')).toBeTruthy();

    variantRepo.setShouldFail(false);
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    await act(async () => {
      await flushPromises();
    });

    expect(screen.getByRole('heading', { name: 'Es Kopi Susu' })).toBeTruthy();
  });
});
