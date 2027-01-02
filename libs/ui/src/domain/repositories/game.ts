import { Game, GameForm } from '../entities';

export interface GameRepository {
  getGameList: (params: {
    page: number;
    itemPerPage: number;
    query: string;
    sortBy: 'created_at';
    orderBy: 'asc' | 'desc';
  }) => {
    games: Game[];
    totalItem: number;
  };

  fetchGameList: (params: {
    page: number;
    itemPerPage: number;
    query: string;
    sortBy: 'created_at';
    orderBy: 'asc' | 'desc';
  }) => Promise<{ games: Game[]; totalItem: number }>;

  fetchGameById: (gameId: number) => Promise<Game>;

  deleteGameById: (gameId: number) => Promise<void>;

  createGame: (formValues: GameForm) => Promise<void>;

  updateGame: (formValues: GameForm, gameId: number) => Promise<void>;
}
