import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GameCreateHandler } from './GameCreateHandler';
import {
  MockAuthRepository,
  MockGameCategoryRepository,
  MockGameRepository,
  MockProfileRepository,
} from '../../../data/mock';
import {
  AuthLogoutUsecase,
  GameCreateUsecase,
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

const mockToastShow = jest.fn();
jest.mock('@tamagui/toast', () => ({
  useToastController: () => ({ show: mockToastShow }),
}));

const settle = () =>
  act(async () => {
    await flushPromises();
  });

beforeEach(() => jest.clearAllMocks());

const type = async (label: string, text: string) => {
  const user = userEvent.setup();
  const input = screen.getByLabelText(label);
  await user.clear(input);
  await user.type(input, text);
};

const submit = async () => {
  await userEvent.setup().click(screen.getByRole('button', { name: 'Submit' }));
  await settle();
};

const renderCreate = async (
  gameCategoryRepository = new MockGameCategoryRepository()
) => {
  const gameRepository = new MockGameRepository();
  render(
    <GameCreateHandler
      authLogoutUsecase={new AuthLogoutUsecase(new MockAuthRepository())}
      profileFindUsecase={new ProfileFindUsecase(new MockProfileRepository())}
      gameCreateUsecase={
        new GameCreateUsecase(gameRepository, gameCategoryRepository, {
          gameCategories: [],
        })
      }
    />
  );
  await settle();
  return gameRepository;
};

const fillForm = async () => {
  await type('Title', 'Skull');
  await userEvent
    .setup()
    .click(screen.getByRole('option', { name: 'Mock Game Category 2' }));
  await type('Min Players', '3');
  await type('Max Players', '6');
  await type('Min Playing Time (minutes)', '15');
  await type('Max Playing Time (minutes)', '45');
  await type('Min Age', '10');
  await type('Complexity (1 to 5)', '2.3');
};

describe('GameCreateHandler', () => {
  it('creates a game with the typed values', async () => {
    const gameRepository = await renderCreate();

    await fillForm();
    await submit();

    expect(gameRepository.games[2]).toEqual(
      expect.objectContaining({
        title: 'Skull',
        category: expect.objectContaining({ id: 2 }),
        imageUrl: null,
        minPlayers: 3,
        maxPlayers: 6,
        minPlayingMinutes: 15,
        maxPlayingMinutes: 45,
        minAge: 10,
        complexity: 2.3,
      })
    );
    expect(mockToastShow).toHaveBeenCalledWith('Create Game Success');
    expect(mockRouterPush).toHaveBeenCalledWith('/games');
  });

  it('points out what is missing', async () => {
    const gameRepository = await renderCreate();

    await submit();

    expect(screen.getByText('Choose a category')).toBeTruthy();
    expect(screen.getByText('Enter a number from 1 to 5')).toBeTruthy();
    expect(gameRepository.games).toHaveLength(2);
  });

  it('refuses a maximum below its minimum', async () => {
    const gameRepository = await renderCreate();

    await fillForm();
    await type('Max Players', '2');
    await type('Max Playing Time (minutes)', '5');
    await submit();

    expect(
      screen.getByText('Must not be below the minimum players')
    ).toBeTruthy();
    expect(
      screen.getByText('Must not be below the minimum playing time')
    ).toBeTruthy();
    expect(gameRepository.games).toHaveLength(2);
  });

  it('asks for a category first when there are none', async () => {
    const gameCategoryRepository = new MockGameCategoryRepository();
    gameCategoryRepository.gameCategories = [];

    await renderCreate(gameCategoryRepository);

    expect(
      screen.getByText('There are no game categories yet. Create one first.')
    ).toBeTruthy();
  });

  it('shows why the API rejected the game', async () => {
    const gameRepository = await renderCreate();
    gameRepository.setRejection('Game category does not exist');

    await fillForm();
    await submit();

    expect(screen.getByText('Game category does not exist')).toBeTruthy();
    expect(mockToastShow).toHaveBeenCalledWith('Create Game Error');
    expect(mockRouterPush).not.toHaveBeenCalled();
  });

  it('can retry a failed category fetch', async () => {
    const gameCategoryRepository = new MockGameCategoryRepository();
    gameCategoryRepository.setShouldFail(true);
    await renderCreate(gameCategoryRepository);

    gameCategoryRepository.setShouldFail(false);
    await userEvent
      .setup()
      .click(screen.getByRole('button', { name: 'Retry' }));
    await settle();

    expect(screen.getByLabelText('Title')).toBeTruthy();
  });
});
