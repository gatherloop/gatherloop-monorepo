import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GameUpdateHandler } from './GameUpdateHandler';
import {
  MockAuthRepository,
  MockGameCategoryRepository,
  MockGameRepository,
  MockProfileRepository,
} from '../../../data/mock';
import {
  AuthLogoutUsecase,
  GameUpdateUsecase,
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

const renderUpdate = async (gameRepository = new MockGameRepository()) => {
  render(
    <GameUpdateHandler
      authLogoutUsecase={new AuthLogoutUsecase(new MockAuthRepository())}
      profileFindUsecase={new ProfileFindUsecase(new MockProfileRepository())}
      gameUpdateUsecase={
        new GameUpdateUsecase(
          gameRepository,
          new MockGameCategoryRepository(),
          { gameId: 1, game: null, gameCategories: [] }
        )
      }
    />
  );
  await settle();
  return gameRepository;
};

describe('GameUpdateHandler', () => {
  it('fills in the saved game and saves only what changed', async () => {
    const gameRepository = await renderUpdate();
    const [savedGame] = gameRepository.games;
    expect(screen.getByDisplayValue('Mock Game 1')).toBeTruthy();
    expect(screen.getByDisplayValue('1.4')).toBeTruthy();

    await type('Title', 'Coup');
    await submit();

    expect(gameRepository.games[0]).toEqual({ ...savedGame, title: 'Coup' });
    expect(mockToastShow).toHaveBeenCalledWith('Update Game Success');
    expect(mockRouterPush).toHaveBeenCalledWith('/games');
  });

  it('can remove the image', async () => {
    const gameRepository = await renderUpdate();

    await userEvent
      .setup()
      .clear(screen.getByLabelText('Image URL (optional)'));
    await submit();

    expect(gameRepository.games[0].imageUrl).toBeNull();
  });

  it('shows why the API rejected the change', async () => {
    const gameRepository = await renderUpdate();
    gameRepository.setRejection('Game category does not exist');

    await submit();

    expect(screen.getByText('Game category does not exist')).toBeTruthy();
    expect(mockRouterPush).not.toHaveBeenCalled();
  });

  it('can retry a failed fetch', async () => {
    const gameRepository = new MockGameRepository();
    gameRepository.setShouldFail(true);
    await renderUpdate(gameRepository);

    gameRepository.setShouldFail(false);
    await userEvent
      .setup()
      .click(screen.getByRole('button', { name: 'Retry' }));
    await settle();

    expect(screen.getByDisplayValue('Mock Game 1')).toBeTruthy();
  });
});
