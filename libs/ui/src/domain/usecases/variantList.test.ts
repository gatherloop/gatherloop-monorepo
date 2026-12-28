import {
  VariantListUsecase,
  VariantListAction,
  VariantListState,
  VariantListParams,
} from './variantList';
import {
  MockVariantRepository,
  MockVariantListQueryRepository,
} from '../../data/mock';
import { UsecaseTester, flushPromises } from '../../utils/usecase';

describe('VariantListUsecase', () => {
  describe('success flow', () => {
    it('should transition loading → loaded → revalidating → loaded → changingParams', async () => {
      const repository = new MockVariantRepository();
      const variantListQueryRepository = new MockVariantListQueryRepository();
      const usecase = new VariantListUsecase(
        repository,
        variantListQueryRepository,
        { variants: [], totalItem: 0 }
      );

      const variantList = new UsecaseTester<
        VariantListUsecase,
        VariantListState,
        VariantListAction,
        VariantListParams
      >(usecase);

      expect(variantList.state).toEqual({
        type: 'loading',
        variants: [],
        totalItem: 0,
        page: variantListQueryRepository.getPage(),
        query: variantListQueryRepository.getSearchQuery(),
        errorMessage: null,
        sortBy: variantListQueryRepository.getSortBy(),
        orderBy: variantListQueryRepository.getOrderBy(),
        itemPerPage: variantListQueryRepository.getItemPerPage(),
        fetchDebounceDelay: 0,
      });

      await flushPromises();
      expect(variantList.state).toEqual({
        type: 'loaded',
        variants: repository.variants,
        totalItem: repository.variants.length,
        page: variantListQueryRepository.getPage(),
        query: variantListQueryRepository.getSearchQuery(),
        errorMessage: null,
        sortBy: variantListQueryRepository.getSortBy(),
        orderBy: variantListQueryRepository.getOrderBy(),
        itemPerPage: variantListQueryRepository.getItemPerPage(),
        fetchDebounceDelay: 0,
      });

      variantList.dispatch({ type: 'FETCH' });
      expect(variantList.state).toEqual({
        type: 'revalidating',
        variants: repository.variants,
        totalItem: repository.variants.length,
        page: variantListQueryRepository.getPage(),
        query: variantListQueryRepository.getSearchQuery(),
        errorMessage: null,
        sortBy: variantListQueryRepository.getSortBy(),
        orderBy: variantListQueryRepository.getOrderBy(),
        itemPerPage: variantListQueryRepository.getItemPerPage(),
        fetchDebounceDelay: 0,
      });

      await flushPromises();
      expect(variantList.state).toEqual({
        type: 'loaded',
        variants: repository.variants,
        totalItem: repository.variants.length,
        page: variantListQueryRepository.getPage(),
        query: variantListQueryRepository.getSearchQuery(),
        errorMessage: null,
        sortBy: variantListQueryRepository.getSortBy(),
        orderBy: variantListQueryRepository.getOrderBy(),
        itemPerPage: variantListQueryRepository.getItemPerPage(),
        fetchDebounceDelay: 0,
      });

      variantList.dispatch({ type: 'CHANGE_PARAMS', page: 2 });
      expect(variantList.state).toEqual({
        type: 'changingParams',
        variants: repository.variants,
        totalItem: repository.variants.length,
        page: 2,
        query: variantListQueryRepository.getSearchQuery(),
        errorMessage: null,
        sortBy: variantListQueryRepository.getSortBy(),
        orderBy: variantListQueryRepository.getOrderBy(),
        itemPerPage: variantListQueryRepository.getItemPerPage(),
        fetchDebounceDelay: 0,
      });
    });
  });

  describe('error flow', () => {
    it('should transition loading → error → loading → loaded', async () => {
      const variantRepository = new MockVariantRepository();
      variantRepository.setShouldFail(true);
      const variantListQueryRepository = new MockVariantListQueryRepository();
      const usecase = new VariantListUsecase(
        variantRepository,
        variantListQueryRepository,
        { variants: [], totalItem: 0 }
      );

      const variantList = new UsecaseTester<
        VariantListUsecase,
        VariantListState,
        VariantListAction,
        VariantListParams
      >(usecase);

      expect(variantList.state).toEqual({
        type: 'loading',
        variants: [],
        totalItem: 0,
        page: variantListQueryRepository.getPage(),
        query: variantListQueryRepository.getSearchQuery(),
        errorMessage: null,
        sortBy: variantListQueryRepository.getSortBy(),
        orderBy: variantListQueryRepository.getOrderBy(),
        itemPerPage: variantListQueryRepository.getItemPerPage(),
        fetchDebounceDelay: 0,
      });

      await flushPromises();
      expect(variantList.state).toEqual({
        type: 'error',
        variants: [],
        totalItem: 0,
        page: variantListQueryRepository.getPage(),
        query: variantListQueryRepository.getSearchQuery(),
        errorMessage: 'Failed to fetch variants',
        sortBy: variantListQueryRepository.getSortBy(),
        orderBy: variantListQueryRepository.getOrderBy(),
        itemPerPage: variantListQueryRepository.getItemPerPage(),
        fetchDebounceDelay: 0,
      });

      variantRepository.setShouldFail(false);
      variantList.dispatch({ type: 'FETCH' });
      expect(variantList.state).toEqual({
        type: 'loading',
        variants: [],
        totalItem: 0,
        page: variantListQueryRepository.getPage(),
        query: variantListQueryRepository.getSearchQuery(),
        errorMessage: null,
        sortBy: variantListQueryRepository.getSortBy(),
        orderBy: variantListQueryRepository.getOrderBy(),
        itemPerPage: variantListQueryRepository.getItemPerPage(),
        fetchDebounceDelay: 0,
      });

      await flushPromises();
      expect(variantList.state).toEqual({
        type: 'loaded',
        variants: variantRepository.variants,
        totalItem: variantRepository.variants.length,
        page: variantListQueryRepository.getPage(),
        query: variantListQueryRepository.getSearchQuery(),
        errorMessage: null,
        sortBy: variantListQueryRepository.getSortBy(),
        orderBy: variantListQueryRepository.getOrderBy(),
        itemPerPage: variantListQueryRepository.getItemPerPage(),
        fetchDebounceDelay: 0,
      });
    });
  });

  describe('sale type filter', () => {
    const createTester = (params: VariantListParams) => {
      const repository = new MockVariantRepository();
      const fetchVariantList = jest.spyOn(repository, 'fetchVariantList');
      const getVariantList = jest.spyOn(repository, 'getVariantList');
      const tester = new UsecaseTester<
        VariantListUsecase,
        VariantListState,
        VariantListAction,
        VariantListParams
      >(
        new VariantListUsecase(
          repository,
          new MockVariantListQueryRepository(),
          params
        )
      );
      return { tester, fetchVariantList, getVariantList };
    };

    it('should send the sale type on fetch, search, and revalidate', async () => {
      const { tester, fetchVariantList, getVariantList } = createTester({
        variants: [],
        totalItem: 0,
        saleType: 'purchase',
      });

      await flushPromises();
      expect(fetchVariantList).toHaveBeenLastCalledWith(
        expect.objectContaining({ saleType: 'purchase' })
      );

      tester.dispatch({ type: 'CHANGE_PARAMS', query: 'kopi', fetchDebounceDelay: 0 });
      await new Promise((resolve) => setTimeout(resolve, 10));
      await flushPromises();

      expect(getVariantList).toHaveBeenLastCalledWith(
        expect.objectContaining({ query: 'kopi', saleType: 'purchase' })
      );
      expect(fetchVariantList).toHaveBeenLastCalledWith(
        expect.objectContaining({ query: 'kopi', saleType: 'purchase' })
      );
    });

    it('should send the requested sort instead of the URL one', async () => {
      const { tester, fetchVariantList } = createTester({
        variants: [],
        totalItem: 0,
        sortBy: 'name',
        orderBy: 'asc',
      });

      await flushPromises();
      expect(tester.state).toMatchObject({ sortBy: 'name', orderBy: 'asc' });
      expect(fetchVariantList).toHaveBeenLastCalledWith(
        expect.objectContaining({ sortBy: 'name', orderBy: 'asc' })
      );
    });

    it('should not filter by sale type unless asked', async () => {
      const { fetchVariantList } = createTester({ variants: [], totalItem: 0 });

      await flushPromises();
      expect(fetchVariantList).toHaveBeenLastCalledWith(
        expect.objectContaining({ saleType: undefined })
      );
    });
  });

  it('should show loaded state when initial data is given', async () => {
    const variantRepository = new MockVariantRepository();
    const variantListQueryRepository = new MockVariantListQueryRepository();
    const variants = [variantRepository.variants[0]];
    const usecase = new VariantListUsecase(
      variantRepository,
      variantListQueryRepository,
      { variants, totalItem: 1 }
    );
    const variantList = new UsecaseTester<
      VariantListUsecase,
      VariantListState,
      VariantListAction,
      VariantListParams
    >(usecase);

    expect(variantList.state.type).toBe('loaded');
    expect(variantList.state.variants).toEqual(variants);
    expect(variantList.state.totalItem).toBe(variants.length);
  });
});
