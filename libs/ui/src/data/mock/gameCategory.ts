import {
  GameCategory,
  GameCategoryForm,
  RequestRejectedError,
} from '../../domain/entities';
import { GameCategoryRepository } from '../../domain/repositories/gameCategory';

const initialGameCategories: GameCategory[] = [
  {
    id: 1,
    name: 'Mock Game Category 1',
    gameCount: 1,
    createdAt: '2024-03-20T00:00:00.000Z',
  },
  {
    id: 2,
    name: 'Mock Game Category 2',
    gameCount: 0,
    createdAt: '2024-03-21T00:00:00.000Z',
  },
];

export class MockGameCategoryRepository implements GameCategoryRepository {
  gameCategories: GameCategory[] = [...initialGameCategories];

  private nextId = 3;
  private shouldFail = false;
  private rejection: string | null = null;

  setShouldFail(value: boolean) {
    this.shouldFail = value;
  }

  setRejection(message: string | null) {
    this.rejection = message;
  }

  private failWhenAsked(message: string) {
    if (this.shouldFail) throw new Error(message);
    if (this.rejection) throw new RequestRejectedError(this.rejection);
  }

  async fetchGameCategoryList(): Promise<GameCategory[]> {
    if (this.shouldFail) throw new Error('Failed to fetch game categories');
    return [...this.gameCategories];
  }

  async fetchGameCategoryById(gameCategoryId: number): Promise<GameCategory> {
    if (this.shouldFail) throw new Error('Failed to fetch game category');
    const gameCategory = this.gameCategories.find(
      ({ id }) => id === gameCategoryId
    );
    if (!gameCategory) throw new Error('Game category not found');
    return { ...gameCategory };
  }

  async createGameCategory(formValues: GameCategoryForm): Promise<void> {
    this.failWhenAsked('Failed to create game category');
    this.gameCategories = [
      ...this.gameCategories,
      {
        ...formValues,
        id: this.nextId++,
        gameCount: 0,
        createdAt: new Date().toISOString(),
      },
    ];
  }

  async updateGameCategory(
    formValues: GameCategoryForm,
    gameCategoryId: number
  ): Promise<void> {
    this.failWhenAsked('Failed to update game category');
    this.gameCategories = this.gameCategories.map((gameCategory) =>
      gameCategory.id === gameCategoryId
        ? { ...gameCategory, ...formValues }
        : gameCategory
    );
  }

  async deleteGameCategoryById(gameCategoryId: number): Promise<void> {
    this.failWhenAsked('Failed to delete game category');
    this.gameCategories = this.gameCategories.filter(
      ({ id }) => id !== gameCategoryId
    );
  }

  reset() {
    this.gameCategories = [...initialGameCategories];
    this.nextId = 3;
    this.shouldFail = false;
    this.rejection = null;
  }
}
