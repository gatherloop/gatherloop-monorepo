import {
  RecipeDetailUsecase,
  RecipeDetailState,
  RecipeDetailAction,
  RecipeDetailParams,
} from './recipeDetail';
import { MockVariantRepository } from '../../data/mock';
import { UsecaseTester, flushPromises } from '../../utils/usecase';

const createTester = (usecase: RecipeDetailUsecase) =>
  new UsecaseTester<
    RecipeDetailUsecase,
    RecipeDetailState,
    RecipeDetailAction,
    RecipeDetailParams
  >(usecase);

describe('RecipeDetailUsecase', () => {
  it('fetches the variant when none was preloaded', async () => {
    const repository = new MockVariantRepository();
    const tester = createTester(
      new RecipeDetailUsecase(repository, { variantId: 1, variant: null })
    );

    expect(tester.state.type).toBe('loading');

    await flushPromises();
    expect(tester.state.type).toBe('loaded');
    expect(tester.state.variant?.id).toBe(1);
  });

  it('starts loaded with a preloaded variant and does not fetch', async () => {
    const repository = new MockVariantRepository();
    const fetchVariantById = jest.spyOn(repository, 'fetchVariantById');
    const variant = repository.variants[0];
    const tester = createTester(
      new RecipeDetailUsecase(repository, { variantId: variant.id, variant })
    );

    await flushPromises();
    expect(tester.state.type).toBe('loaded');
    expect(tester.state.variant).toBe(variant);
    expect(fetchVariantById).not.toHaveBeenCalled();
  });

  it('goes to error when the fetch fails and recovers on retry', async () => {
    const repository = new MockVariantRepository();
    repository.setShouldFail(true);
    const tester = createTester(
      new RecipeDetailUsecase(repository, { variantId: 1, variant: null })
    );

    await flushPromises();
    expect(tester.state.type).toBe('error');
    expect(tester.state.errorMessage).toBe('Failed to fetch recipe');

    repository.setShouldFail(false);
    tester.dispatch({ type: 'FETCH' });
    expect(tester.state.type).toBe('loading');
    expect(tester.state.errorMessage).toBeNull();

    await flushPromises();
    expect(tester.state.type).toBe('loaded');
  });

  it('refetches fresh data from loaded', async () => {
    const repository = new MockVariantRepository();
    const variant = repository.variants[0];
    const tester = createTester(
      new RecipeDetailUsecase(repository, { variantId: variant.id, variant })
    );

    repository.variants[0] = { ...variant, recipe: 'Shake 10 times' };
    tester.dispatch({ type: 'FETCH' });
    expect(tester.state.type).toBe('loading');

    await flushPromises();
    expect(tester.state.type).toBe('loaded');
    expect(tester.state.variant?.recipe).toBe('Shake 10 times');
  });

  it('ignores a stray FETCH_SUCCESS outside loading', () => {
    const repository = new MockVariantRepository();
    const variant = repository.variants[0];
    const tester = createTester(
      new RecipeDetailUsecase(repository, { variantId: variant.id, variant })
    );

    tester.dispatch({ type: 'FETCH_SUCCESS', variant: repository.variants[1] });
    expect(tester.state.variant).toBe(variant);
  });
});
