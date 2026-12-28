import React from 'react';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProductUpdateHandler } from './ProductUpdateHandler';
import {
  MockAuthRepository,
  MockCategoryRepository,
  MockMaterialListQueryRepository,
  MockMaterialRepository,
  MockProductRepository,
  MockVariantRepository,
  MockProfileRepository,
} from '../../../data/mock';
import {
  AuthLogoutUsecase,
  MaterialListUsecase,
  ProductUpdateUsecase,
  VariantDeleteUsecase,
  ProfileFindUsecase,
} from '../../../domain';
import { flushPromises } from '../../../utils/testUtils';

const mockRouterPush = jest.fn();
jest.mock('solito/router', () => ({
  useRouter: () => ({ push: mockRouterPush, replace: jest.fn(), back: jest.fn() }),
}));

const mockToastShow = jest.fn();
jest.mock('@tamagui/toast', () => ({
  useToastController: () => ({ show: mockToastShow }),
}));

const createProps = (
  options: {
    productId?: number;
    productShouldFail?: boolean;
    preloaded?: boolean;
    withSharedMaterial?: boolean;
  } = {}
) => {
  const productId = options.productId ?? 1;
  const productRepo = new MockProductRepository();
  const categoryRepo = new MockCategoryRepository();
  const variantRepo = new MockVariantRepository();
  const materialRepo = new MockMaterialRepository();

  if (options.productShouldFail) productRepo.setShouldFail(true);
  if (options.withSharedMaterial) {
    productRepo.products = productRepo.products.map((product) =>
      product.id === productId
        ? {
            ...product,
            materials: [
              {
                id: 7,
                materialId: materialRepo.materials[1].id,
                amount: 150,
                material: materialRepo.materials[1],
              },
            ],
          }
        : product
    );
  }

  const preloadedProduct = options.preloaded
    ? productRepo.products.find((p) => p.id === productId) ?? null
    : null;
  const preloadedCategories = options.preloaded ? categoryRepo.categories : [];

  return {
    authLogoutUsecase: new AuthLogoutUsecase(new MockAuthRepository()),
    profileFindUsecase: new ProfileFindUsecase(new MockProfileRepository()),
    productUpdateUsecase: new ProductUpdateUsecase(
      productRepo,
      categoryRepo,
      variantRepo,
      {
        productId,
        product: preloadedProduct,
        categories: preloadedCategories,
        variants: [],
      }
    ),
    variantDeleteUsecase: new VariantDeleteUsecase(variantRepo),
    materialListUsecase: new MaterialListUsecase(
      materialRepo,
      new MockMaterialListQueryRepository(),
      { materials: materialRepo.materials, totalItem: materialRepo.materials.length }
    ),
  };
};

describe('ProductUpdateHandler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(async () => {
    await act(async () => {
      await flushPromises();
    });
  });

  describe('loading and data states', () => {
    it('should show loading state while fetching product', async () => {
      render(<ProductUpdateHandler {...createProps()} />);
      expect(screen.getByText('Fetching Product...')).toBeTruthy();
      await act(async () => {
        await flushPromises();
      });
    });

    it('should show the form after product data loads', async () => {
      render(<ProductUpdateHandler {...createProps()} />);

      await act(async () => {
        await flushPromises();
      });

      expect(screen.getByRole('button', { name: 'Submit' })).toBeTruthy();
    });

    it('should render pre-filled form when product is preloaded', async () => {
      render(<ProductUpdateHandler {...createProps({ preloaded: true })} />);
      expect(screen.getByDisplayValue('Product 1')).toBeTruthy();
      await act(async () => {
        await flushPromises();
      });
    });

    it('should fill the form with fetched values when data loads after mount', async () => {
      render(<ProductUpdateHandler {...createProps({ preloaded: false })} />);

      await act(async () => {
        await flushPromises();
      });

      expect(screen.getByDisplayValue('Product 1')).toBeTruthy();
    });

    it('should show error state when product fetch fails', async () => {
      render(<ProductUpdateHandler {...createProps({ productShouldFail: true })} />);

      await act(async () => {
        await flushPromises();
      });

      expect(screen.getByRole('heading', { name: 'Failed to Fetch Product' })).toBeTruthy();
    });
  });

  describe('navigation', () => {
    it('should navigate to "/products" after successful update', async () => {
      const user = userEvent.setup();
      render(<ProductUpdateHandler {...createProps({ preloaded: true })} />);

      const nameInput = screen.getByRole('textbox', { name: 'Name' });
      await user.clear(nameInput);
      await user.type(nameInput, 'Updated Product');
      await user.click(screen.getByRole('button', { name: 'Submit' }));

      await act(async () => {
        await flushPromises();
      });

      expect(mockRouterPush).toHaveBeenCalledWith('/products');
    });

    it('should submit the menu card visibility toggled on an option', async () => {
      const updateProductSpy = jest.spyOn(
        MockProductRepository.prototype,
        'updateProduct'
      );
      const user = userEvent.setup();
      render(<ProductUpdateHandler {...createProps({ preloaded: true })} />);

      const menuCardSwitch = screen.getByRole('switch', {
        name: 'Show on menu card',
      });
      expect(menuCardSwitch.getAttribute('aria-checked')).toBe('false');

      await user.click(menuCardSwitch);
      await user.click(screen.getByRole('button', { name: 'Submit' }));

      await act(async () => {
        await flushPromises();
      });

      expect(updateProductSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          options: [
            expect.objectContaining({ name: 'Size', showOnMenuCard: true }),
          ],
        }),
        1
      );
      updateProductSpy.mockRestore();
    });

    it('should submit a shared material added from the material picker', async () => {
      const updateProductSpy = jest.spyOn(
        MockProductRepository.prototype,
        'updateProduct'
      );
      const user = userEvent.setup();
      render(<ProductUpdateHandler {...createProps({ preloaded: true })} />);

      await act(async () => {
        await flushPromises();
      });

      await user.click(
        screen.getByRole('button', { name: 'Add Shared Materials' })
      );
      await user.click(screen.getByText('Material 1'));

      expect(
        screen.getByRole('button', { name: 'Remove Material 1' })
      ).toBeTruthy();

      await user.click(screen.getByRole('button', { name: 'Submit' }));

      await act(async () => {
        await flushPromises();
      });

      expect(updateProductSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          materials: [expect.objectContaining({ materialId: 1, amount: 1 })],
        }),
        1
      );
      updateProductSpy.mockRestore();
    });

    it('should pre-fill shared materials and submit their removal', async () => {
      const updateProductSpy = jest.spyOn(
        MockProductRepository.prototype,
        'updateProduct'
      );
      const user = userEvent.setup();
      render(
        <ProductUpdateHandler
          {...createProps({ preloaded: true, withSharedMaterial: true })}
        />
      );

      await act(async () => {
        await flushPromises();
      });

      await user.click(
        screen.getByRole('button', { name: 'Remove Material 2' })
      );

      expect(
        screen.queryByRole('button', { name: 'Remove Material 2' })
      ).toBeNull();

      await user.click(screen.getByRole('button', { name: 'Submit' }));

      await act(async () => {
        await flushPromises();
      });

      expect(updateProductSpy).toHaveBeenCalledWith(
        expect.objectContaining({ materials: [] }),
        1
      );
      updateProductSpy.mockRestore();
    });

    it('should keep pre-filled shared materials when submitting unchanged', async () => {
      const updateProductSpy = jest.spyOn(
        MockProductRepository.prototype,
        'updateProduct'
      );
      const user = userEvent.setup();
      render(
        <ProductUpdateHandler
          {...createProps({ preloaded: true, withSharedMaterial: true })}
        />
      );

      await act(async () => {
        await flushPromises();
      });

      await user.click(screen.getByRole('button', { name: 'Submit' }));

      await act(async () => {
        await flushPromises();
      });

      expect(updateProductSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          materials: [
            expect.objectContaining({ id: 7, materialId: 2, amount: 150 }),
          ],
        }),
        1
      );
      updateProductSpy.mockRestore();
    });

    it('should not navigate when update fails', async () => {
      const user = userEvent.setup();
      const productRepo = new MockProductRepository();
      const categoryRepo = new MockCategoryRepository();
      const variantRepo = new MockVariantRepository();
      const preloadedProduct = productRepo.products[0];
      const preloadedCategories = categoryRepo.categories;

      const productUpdateUsecase = new ProductUpdateUsecase(
        productRepo,
        categoryRepo,
        variantRepo,
        {
          productId: preloadedProduct.id,
          product: preloadedProduct,
          categories: preloadedCategories,
          variants: [],
        }
      );
      productRepo.setShouldFail(true);

      render(
        <ProductUpdateHandler
          authLogoutUsecase={new AuthLogoutUsecase(new MockAuthRepository())}
          profileFindUsecase={new ProfileFindUsecase(new MockProfileRepository())}
          productUpdateUsecase={productUpdateUsecase}
          variantDeleteUsecase={new VariantDeleteUsecase(variantRepo)}
          materialListUsecase={new MaterialListUsecase(
            new MockMaterialRepository(),
            new MockMaterialListQueryRepository(),
            { materials: [], totalItem: 0 }
          )}
        />
      );

      const nameInput = screen.getByRole('textbox', { name: 'Name' });
      await user.clear(nameInput);
      await user.type(nameInput, 'Updated Product');
      await user.click(screen.getByRole('button', { name: 'Submit' }));

      await act(async () => {
        await flushPromises();
      });

      expect(mockRouterPush).not.toHaveBeenCalled();
    });

    it('should not navigate without user interaction', async () => {
      render(<ProductUpdateHandler {...createProps({ preloaded: true })} />);

      await act(async () => {
        await flushPromises();
      });

      expect(mockRouterPush).not.toHaveBeenCalled();
    });
  });

  describe('validation', () => {
    it('should show error message when name field is empty and submit is clicked', async () => {
      const user = userEvent.setup();
      render(<ProductUpdateHandler {...createProps({ preloaded: true })} />);

      const nameInput = screen.getByRole('textbox', { name: 'Name' });
      await user.clear(nameInput);
      await user.click(screen.getByRole('button', { name: 'Submit' }));

      await act(async () => {
        await flushPromises();
      });

      expect(screen.getByText('String must contain at least 1 character(s)')).toBeTruthy();
    });
  });

  describe('toast notifications', () => {
    it('should show toast error message when update fails', async () => {
      const user = userEvent.setup();
      const productRepo = new MockProductRepository();
      const categoryRepo = new MockCategoryRepository();
      const variantRepo = new MockVariantRepository();
      const preloadedProduct = productRepo.products[0];

      const productUpdateUsecase = new ProductUpdateUsecase(
        productRepo,
        categoryRepo,
        variantRepo,
        {
          productId: preloadedProduct.id,
          product: preloadedProduct,
          categories: categoryRepo.categories,
          variants: [],
        }
      );
      productRepo.setShouldFail(true);

      render(
        <ProductUpdateHandler
          authLogoutUsecase={new AuthLogoutUsecase(new MockAuthRepository())}
          profileFindUsecase={new ProfileFindUsecase(new MockProfileRepository())}
          productUpdateUsecase={productUpdateUsecase}
          variantDeleteUsecase={new VariantDeleteUsecase(variantRepo)}
          materialListUsecase={new MaterialListUsecase(
            new MockMaterialRepository(),
            new MockMaterialListQueryRepository(),
            { materials: [], totalItem: 0 }
          )}
        />
      );

      const nameInput = screen.getByRole('textbox', { name: 'Name' });
      await user.clear(nameInput);
      await user.type(nameInput, 'Updated Product');
      await user.click(screen.getByRole('button', { name: 'Submit' }));

      await act(async () => {
        await flushPromises();
      });

      expect(mockToastShow).toHaveBeenCalledWith('Update Product Error');
    });
  });

  describe('error banner', () => {
    it('should show error banner when update fails', async () => {
      const user = userEvent.setup();
      const productRepo = new MockProductRepository();
      const categoryRepo = new MockCategoryRepository();
      const variantRepo = new MockVariantRepository();
      const preloadedProduct = productRepo.products[0];

      const productUpdateUsecase = new ProductUpdateUsecase(
        productRepo,
        categoryRepo,
        variantRepo,
        {
          productId: preloadedProduct.id,
          product: preloadedProduct,
          categories: categoryRepo.categories,
          variants: [],
        }
      );
      productRepo.setShouldFail(true);

      render(
        <ProductUpdateHandler
          authLogoutUsecase={new AuthLogoutUsecase(new MockAuthRepository())}
          profileFindUsecase={new ProfileFindUsecase(new MockProfileRepository())}
          productUpdateUsecase={productUpdateUsecase}
          variantDeleteUsecase={new VariantDeleteUsecase(variantRepo)}
          materialListUsecase={new MaterialListUsecase(
            new MockMaterialRepository(),
            new MockMaterialListQueryRepository(),
            { materials: [], totalItem: 0 }
          )}
        />
      );

      const nameInput = screen.getByRole('textbox', { name: 'Name' });
      await user.clear(nameInput);
      await user.type(nameInput, 'Updated Product');
      await user.click(screen.getByRole('button', { name: 'Submit' }));

      await act(async () => {
        await flushPromises();
      });

      expect(screen.getByText('Failed to submit. Please try again.')).toBeTruthy();
    });

    it('should not show error banner before any submission', () => {
      render(<ProductUpdateHandler {...createProps({ preloaded: true })} />);
      expect(screen.queryByText('Failed to submit. Please try again.')).toBeNull();
    });
  });

  describe('variant delete modal', () => {
    it('should not show variant delete modal initially', async () => {
      render(<ProductUpdateHandler {...createProps({ preloaded: true })} />);

      await act(async () => {
        await flushPromises();
      });

      expect(screen.queryByRole('heading', { name: 'Delete Variant ?' })).toBeNull();
    });
  });

  describe('error recovery', () => {
    it('should refetch product when retry button is pressed after error', async () => {
      const user = userEvent.setup();
      const productRepo = new MockProductRepository();
      productRepo.setShouldFail(true);

      render(
        <ProductUpdateHandler
          authLogoutUsecase={new AuthLogoutUsecase(new MockAuthRepository())}
          profileFindUsecase={new ProfileFindUsecase(new MockProfileRepository())}
          productUpdateUsecase={new ProductUpdateUsecase(
            productRepo,
            new MockCategoryRepository(),
            new MockVariantRepository(),
            { productId: 1, product: null, categories: [], variants: [] }
          )}
          variantDeleteUsecase={new VariantDeleteUsecase(new MockVariantRepository())}
          materialListUsecase={new MaterialListUsecase(
            new MockMaterialRepository(),
            new MockMaterialListQueryRepository(),
            { materials: [], totalItem: 0 }
          )}
        />
      );

      await act(async () => {
        await flushPromises();
      });

      expect(screen.getByRole('heading', { name: 'Failed to Fetch Product' })).toBeTruthy();

      productRepo.setShouldFail(false);

      await user.click(screen.getByRole('button', { name: 'Retry' }));

      await act(async () => {
        await flushPromises();
      });

      expect(screen.getByRole('button', { name: 'Submit' })).toBeTruthy();
    });
  });
});
