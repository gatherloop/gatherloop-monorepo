import { VariantSortBy } from '../entities';

export interface VariantListQueryRepository {
  getPage: () => number;
  setPage: (page: number) => void;

  getItemPerPage: () => number;
  setItemPerPage: (itemPerPage: number) => void;

  getSearchQuery: () => string;
  setSearchQuery: (query: string) => void;

  getSortBy: () => VariantSortBy;
  setSortBy: (sortBy: VariantSortBy) => void;

  getOrderBy: () => 'asc' | 'desc';
  setOrderBy: (orderBy: 'asc' | 'desc') => void;
}
