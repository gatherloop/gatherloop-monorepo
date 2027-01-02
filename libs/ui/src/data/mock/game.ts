import { Game, GameForm, RequestRejectedError } from '../../domain/entities';
import { GameRepository } from '../../domain/repositories/game';

const initialGames: Game[] = [
  {
    id: 1,
    title: 'Mock Game 1',
    description: 'Bluff your way to power',
    imageUrl: 'https://example.com/game-1.png',
    category: { id: 1, name: 'Mock Game Category 1' },
    minPlayers: 2,
    maxPlayers: 6,
    minPlayingMinutes: 10,
    maxPlayingMinutes: 15,
    minAge: 10,
    complexity: 1.4,
    createdAt: '2024-03-20T00:00:00.000Z',
  },
  {
    id: 2,
    title: 'Mock Game 2',
    description: '',
    imageUrl: null,
    category: { id: 2, name: 'Mock Game Category 2' },
    minPlayers: 2,
    maxPlayers: 2,
    minPlayingMinutes: 30,
    maxPlayingMinutes: 30,
    minAge: 0,
    complexity: 2,
    createdAt: '2024-03-21T00:00:00.000Z',
  },
];

const toMockGame = (
  { categoryId, imageUrl, ...values }: GameForm,
  game: Pick<Game, 'id' | 'createdAt'>
): Game => ({
  ...values,
  id: game.id,
  createdAt: game.createdAt,
  imageUrl: imageUrl || null,
  category: { id: categoryId, name: `Mock Game Category ${categoryId}` },
});

export class MockGameRepository implements GameRepository {
  games: Game[] = [...initialGames];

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

  getGameList() {
    return { games: [...this.games], totalItem: this.games.length };
  }

  async fetchGameList() {
    if (this.shouldFail) throw new Error('Failed to fetch games');
    return { games: [...this.games], totalItem: this.games.length };
  }

  async fetchGameById(gameId: number): Promise<Game> {
    if (this.shouldFail) throw new Error('Failed to fetch game');
    const game = this.games.find(({ id }) => id === gameId);
    if (!game) throw new Error('Game not found');
    return { ...game };
  }

  async createGame(formValues: GameForm): Promise<void> {
    this.failWhenAsked('Failed to create game');
    this.games = [
      ...this.games,
      toMockGame(formValues, {
        id: this.nextId++,
        createdAt: new Date().toISOString(),
      }),
    ];
  }

  async updateGame(formValues: GameForm, gameId: number): Promise<void> {
    this.failWhenAsked('Failed to update game');
    this.games = this.games.map((game) =>
      game.id === gameId ? toMockGame(formValues, game) : game
    );
  }

  async deleteGameById(gameId: number): Promise<void> {
    this.failWhenAsked('Failed to delete game');
    this.games = this.games.filter(({ id }) => id !== gameId);
  }

  reset() {
    this.games = [...initialGames];
    this.nextId = 3;
    this.shouldFail = false;
    this.rejection = null;
  }
}
