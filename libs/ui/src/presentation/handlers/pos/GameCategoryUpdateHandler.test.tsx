import React from 'react';
import { render, screen, act, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GameCategoryUpdateHandler } from './GameCategoryUpdateHandler';
import {
  MockAuthRepository,
  MockGameCategoryRepository,
  MockProfileRepository,
} from '../../../data/mock';
import {
  AuthLogoutUsecase,
  GameCategoryUpdateUsecase,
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

const createProps = (
  options: {
    gameCategoryId?: number;
    shouldFail?: boolean;
    preloaded?: boolean;
  } = {}
) => {
  const gameCategoryId = options.gameCategoryId ?? 1;
  const gameCategoryRepo = new MockGameCategoryRepository();
  if (options.shouldFail) gameCategoryRepo.setShouldFail(true);

  const preloadedGameCategory = options.preloaded
    ? gameCategoryRepo.gameCategories.find((c) => c.id === gameCategoryId) ??
      null
    : null;

  return {
    authLogoutUsecase: new AuthLogoutUsecase(new MockAuthRepository()),
    profileFindUsecase: new ProfileFindUsecase(new MockProfileRepository()),
    gameCategoryUpdateUsecase: new GameCategoryUpdateUsecase(gameCategoryRepo, {
      gameCategoryId,
      gameCategory: preloadedGameCategory,
    }),
  };
};

describe('GameCategoryUpdateHandler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(async () => {
    await act(async () => {
      await flushPromises();
    });
  });

  describe('loading and data states', () => {
    it('should show loading state while fetching game category', async () => {
      render(<GameCategoryUpdateHandler {...createProps()} />);
      expect(screen.getByText('Fetching Game Category...')).toBeTruthy();
      await act(async () => {
        await flushPromises();
      });
    });

    it('should show the form after game category data loads', async () => {
      render(<GameCategoryUpdateHandler {...createProps()} />);

      await act(async () => {
        await flushPromises();
      });

      expect(screen.getByRole('button', { name: 'Submit' })).toBeTruthy();
    });

    it('should render pre-filled form when game category is preloaded', async () => {
      render(
        <GameCategoryUpdateHandler {...createProps({ preloaded: true })} />
      );
      expect(screen.getByDisplayValue('Mock Game Category 1')).toBeTruthy();
      await act(async () => {
        await flushPromises();
      });
    });

    it('should fill the form with fetched values when data loads after mount', async () => {
      render(
        <GameCategoryUpdateHandler {...createProps({ preloaded: false })} />
      );

      await act(async () => {
        await flushPromises();
      });

      expect(screen.getByDisplayValue('Mock Game Category 1')).toBeTruthy();
    });

    it('should show error state when game category fetch fails', async () => {
      render(
        <GameCategoryUpdateHandler {...createProps({ shouldFail: true })} />
      );

      await act(async () => {
        await flushPromises();
      });

      expect(
        screen.getByRole('heading', { name: 'Failed to Fetch Game Category' })
      ).toBeTruthy();
    });
  });

  describe('navigation', () => {
    it('should navigate to "/game-categories" after successful update', async () => {
      const user = userEvent.setup();
      render(
        <GameCategoryUpdateHandler {...createProps({ preloaded: true })} />
      );

      const nameInput = screen.getByRole('textbox', { name: 'Name' });
      await user.clear(nameInput);
      await user.type(nameInput, 'Updated Game Category');
      await user.click(screen.getByRole('button', { name: 'Submit' }));

      await act(async () => {
        await flushPromises();
      });

      expect(mockRouterPush).toHaveBeenCalledWith('/game-categories');
    });

    it('should not navigate when update fails', async () => {
      const user = userEvent.setup();
      const gameCategoryRepo = new MockGameCategoryRepository();
      const preloadedGameCategory = gameCategoryRepo.gameCategories[0];
      const gameCategoryUpdateUsecase = new GameCategoryUpdateUsecase(
        gameCategoryRepo,
        {
          gameCategoryId: preloadedGameCategory.id,
          gameCategory: preloadedGameCategory,
        }
      );
      gameCategoryRepo.setShouldFail(true);

      render(
        <GameCategoryUpdateHandler
          authLogoutUsecase={new AuthLogoutUsecase(new MockAuthRepository())}
          profileFindUsecase={
            new ProfileFindUsecase(new MockProfileRepository())
          }
          gameCategoryUpdateUsecase={gameCategoryUpdateUsecase}
        />
      );

      const nameInput = screen.getByRole('textbox', { name: 'Name' });
      await user.clear(nameInput);
      await user.type(nameInput, 'Updated Game Category');
      await user.click(screen.getByRole('button', { name: 'Submit' }));

      await act(async () => {
        await flushPromises();
      });

      expect(mockRouterPush).not.toHaveBeenCalled();
    });

    it('should not navigate without user interaction', async () => {
      render(
        <GameCategoryUpdateHandler {...createProps({ preloaded: true })} />
      );

      await act(async () => {
        await flushPromises();
      });

      expect(mockRouterPush).not.toHaveBeenCalled();
    });
  });

  describe('validation', () => {
    it('should show error message when name field is empty and submit is clicked', async () => {
      const user = userEvent.setup();
      render(
        <GameCategoryUpdateHandler {...createProps({ preloaded: true })} />
      );

      const nameInput = screen.getByRole('textbox', { name: 'Name' });
      await user.clear(nameInput);
      await user.click(screen.getByRole('button', { name: 'Submit' }));

      await act(async () => {
        await flushPromises();
      });

      expect(
        screen.getByText('String must contain at least 1 character(s)')
      ).toBeTruthy();
    });
  });

  describe('loading states', () => {
    it('should disable submit button and show spinner while updating', async () => {
      const user = userEvent.setup();
      let resolveUpdate!: () => void;
      const gameCategoryRepo = new MockGameCategoryRepository();
      jest.spyOn(gameCategoryRepo, 'updateGameCategory').mockImplementation(
        () =>
          new Promise<void>((resolve) => {
            resolveUpdate = resolve;
          })
      );
      const preloadedGameCategory = gameCategoryRepo.gameCategories[0];

      render(
        <GameCategoryUpdateHandler
          authLogoutUsecase={new AuthLogoutUsecase(new MockAuthRepository())}
          profileFindUsecase={
            new ProfileFindUsecase(new MockProfileRepository())
          }
          gameCategoryUpdateUsecase={
            new GameCategoryUpdateUsecase(gameCategoryRepo, {
              gameCategoryId: preloadedGameCategory.id,
              gameCategory: preloadedGameCategory,
            })
          }
        />
      );

      const nameInput = screen.getByRole('textbox', { name: 'Name' });
      await user.clear(nameInput);
      await user.type(nameInput, 'Updated Game Category');
      await user.click(screen.getByRole('button', { name: 'Submit' }));

      await waitFor(() =>
        expect(
          (screen.getByRole('button', { name: 'Submit' }) as HTMLButtonElement)
            .disabled
        ).toBe(true)
      );
      expect(screen.getByTestId('spinner')).toBeTruthy();

      await act(async () => {
        resolveUpdate();
        await flushPromises();
      });

      expect(screen.queryByTestId('spinner')).toBeNull();
      expect(mockRouterPush).toHaveBeenCalledWith('/game-categories');
    });

    it('should not disable submit button when form is loaded', async () => {
      render(
        <GameCategoryUpdateHandler {...createProps({ preloaded: true })} />
      );

      await act(async () => {
        await flushPromises();
      });

      expect(
        (screen.getByRole('button', { name: 'Submit' }) as HTMLButtonElement)
          .disabled
      ).toBe(false);
    });
  });

  describe('toast notifications', () => {
    it('should show toast error message when update fails', async () => {
      const user = userEvent.setup();
      const gameCategoryRepo = new MockGameCategoryRepository();
      const preloadedGameCategory = gameCategoryRepo.gameCategories[0];
      const gameCategoryUpdateUsecase = new GameCategoryUpdateUsecase(
        gameCategoryRepo,
        {
          gameCategoryId: preloadedGameCategory.id,
          gameCategory: preloadedGameCategory,
        }
      );
      gameCategoryRepo.setShouldFail(true);

      render(
        <GameCategoryUpdateHandler
          authLogoutUsecase={new AuthLogoutUsecase(new MockAuthRepository())}
          profileFindUsecase={
            new ProfileFindUsecase(new MockProfileRepository())
          }
          gameCategoryUpdateUsecase={gameCategoryUpdateUsecase}
        />
      );

      const nameInput = screen.getByRole('textbox', { name: 'Name' });
      await user.clear(nameInput);
      await user.type(nameInput, 'Updated Game Category');
      await user.click(screen.getByRole('button', { name: 'Submit' }));

      await act(async () => {
        await flushPromises();
      });

      expect(mockToastShow).toHaveBeenCalledWith('Update Game Category Error');
    });
  });

  describe('error banner', () => {
    it('should show error banner when update fails', async () => {
      const user = userEvent.setup();
      const gameCategoryRepo = new MockGameCategoryRepository();
      const preloadedGameCategory = gameCategoryRepo.gameCategories[0];
      const gameCategoryUpdateUsecase = new GameCategoryUpdateUsecase(
        gameCategoryRepo,
        {
          gameCategoryId: preloadedGameCategory.id,
          gameCategory: preloadedGameCategory,
        }
      );
      gameCategoryRepo.setShouldFail(true);

      render(
        <GameCategoryUpdateHandler
          authLogoutUsecase={new AuthLogoutUsecase(new MockAuthRepository())}
          profileFindUsecase={
            new ProfileFindUsecase(new MockProfileRepository())
          }
          gameCategoryUpdateUsecase={gameCategoryUpdateUsecase}
        />
      );

      const nameInput = screen.getByRole('textbox', { name: 'Name' });
      await user.clear(nameInput);
      await user.type(nameInput, 'Updated Game Category');
      await user.click(screen.getByRole('button', { name: 'Submit' }));

      await act(async () => {
        await flushPromises();
      });

      expect(
        screen.getByText('Failed to submit. Please try again.')
      ).toBeTruthy();
    });

    it('should not show error banner before any submission', () => {
      render(
        <GameCategoryUpdateHandler {...createProps({ preloaded: true })} />
      );
      expect(
        screen.queryByText('Failed to submit. Please try again.')
      ).toBeNull();
    });
  });

  describe('error recovery', () => {
    it('should refetch game category when retry button is pressed after error', async () => {
      const user = userEvent.setup();
      const gameCategoryRepo = new MockGameCategoryRepository();
      gameCategoryRepo.setShouldFail(true);

      render(
        <GameCategoryUpdateHandler
          authLogoutUsecase={new AuthLogoutUsecase(new MockAuthRepository())}
          profileFindUsecase={
            new ProfileFindUsecase(new MockProfileRepository())
          }
          gameCategoryUpdateUsecase={
            new GameCategoryUpdateUsecase(gameCategoryRepo, {
              gameCategoryId: 1,
              gameCategory: null,
            })
          }
        />
      );

      await act(async () => {
        await flushPromises();
      });

      expect(
        screen.getByRole('heading', { name: 'Failed to Fetch Game Category' })
      ).toBeTruthy();

      gameCategoryRepo.setShouldFail(false);

      await user.click(screen.getByRole('button', { name: 'Retry' }));

      await act(async () => {
        await flushPromises();
      });

      expect(screen.getByRole('button', { name: 'Submit' })).toBeTruthy();
    });
  });
});
