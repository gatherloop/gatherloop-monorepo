import React from 'react';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GameListHandler } from './GameListHandler';
import {
  MockAuthRepository,
  MockGameRepository,
  MockGameListQueryRepository,
  MockProfileRepository,
} from '../../../data/mock';
import {
  AuthLogoutUsecase,
  GameDeleteUsecase,
  GameListUsecase,
  ProfileFindUsecase,
  Permission,
} from '../../../domain';
import { flushPromises } from '../../../utils/testUtils';
import { getShownActions, renderWithPermissions } from '../permissionTestUtils';

const mockRouterPush = jest.fn();
jest.mock('solito/router', () => ({
  useRouter: () => ({
    push: mockRouterPush,
    replace: jest.fn(),
    back: jest.fn(),
  }),
}));

jest.mock('@tamagui/toast', () => ({
  useToastController: () => ({ show: jest.fn() }),
}));

const createProps = (
  options: {
    gameRepo?: MockGameRepository;
    authRepo?: MockAuthRepository;
  } = {}
) => {
  const gameRepo = options.gameRepo ?? new MockGameRepository();
  const authRepo = options.authRepo ?? new MockAuthRepository();
  return {
    authLogoutUsecase: new AuthLogoutUsecase(authRepo),
    profileFindUsecase: new ProfileFindUsecase(new MockProfileRepository()),
    gameListUsecase: new GameListUsecase(
      gameRepo,
      new MockGameListQueryRepository(),
      { games: [], totalItem: 0 }
    ),
    gameDeleteUsecase: new GameDeleteUsecase(gameRepo),
  };
};

describe('GameListHandler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('loading and data states', () => {
    it('should show skeleton list during initial loading', async () => {
      render(<GameListHandler {...createProps()} />);
      expect(screen.getByTestId('skeleton-list')).toBeTruthy();
      await act(async () => {
        await flushPromises();
      });
    });

    it('should show game list after successful fetch', async () => {
      render(<GameListHandler {...createProps()} />);

      await act(async () => {
        await flushPromises();
      });

      expect(screen.getByRole('heading', { name: 'Mock Game 1' })).toBeTruthy();
      expect(screen.getByRole('heading', { name: 'Mock Game 2' })).toBeTruthy();
    });

    it('should show the category, players, time, age and complexity', async () => {
      render(<GameListHandler {...createProps()} />);

      await act(async () => {
        await flushPromises();
      });

      expect(screen.getByText('Mock Game Category 1')).toBeTruthy();
      expect(screen.getByText('2–6')).toBeTruthy();
      expect(screen.getByText('10–15 min')).toBeTruthy();
      expect(screen.getByText('30 min')).toBeTruthy();
      expect(screen.getByText('10+')).toBeTruthy();
      expect(screen.getByText('1.4 / 5')).toBeTruthy();
    });

    it('should show error state when fetch fails', async () => {
      const gameRepo = new MockGameRepository();
      gameRepo.setShouldFail(true);

      render(<GameListHandler {...createProps({ gameRepo })} />);

      await act(async () => {
        await flushPromises();
      });

      expect(
        screen.getByRole('heading', { name: 'Failed to Fetch Games' })
      ).toBeTruthy();
    });

    it('should not show skeleton after data is loaded', async () => {
      render(<GameListHandler {...createProps()} />);

      await act(async () => {
        await flushPromises();
      });

      expect(screen.queryByTestId('skeleton-list')).toBeNull();
    });

    it('should preserve list content during revalidation after delete', async () => {
      const user = userEvent.setup();
      render(<GameListHandler {...createProps()} />);

      await act(async () => {
        await flushPromises();
      });

      const deleteMenuItems = screen.getAllByRole('button', { name: 'Delete' });
      await user.click(deleteMenuItems[0]);
      await user.click(screen.getByRole('button', { name: 'Yes' }));

      expect(screen.queryByTestId('skeleton-list')).toBeNull();

      await act(async () => {
        await flushPromises();
      });

      expect(screen.queryByTestId('skeleton-list')).toBeNull();
    });

    it('should show empty state when no games exist', async () => {
      const gameRepo = new MockGameRepository();
      gameRepo.games = [];

      render(<GameListHandler {...createProps({ gameRepo })} />);

      await act(async () => {
        await flushPromises();
      });

      expect(
        screen.getByRole('heading', { name: 'Oops, Game is Empty' })
      ).toBeTruthy();
    });

    it('should show create CTA button in empty state', async () => {
      const gameRepo = new MockGameRepository();
      gameRepo.games = [];
      render(<GameListHandler {...createProps({ gameRepo })} />);
      await act(async () => {
        await flushPromises();
      });
      expect(screen.getByRole('button', { name: 'Create Game' })).toBeTruthy();
    });

    it('should navigate to create page when CTA button is pressed', async () => {
      const user = userEvent.setup();
      const gameRepo = new MockGameRepository();
      gameRepo.games = [];
      render(<GameListHandler {...createProps({ gameRepo })} />);
      await act(async () => {
        await flushPromises();
      });
      await user.click(screen.getByRole('button', { name: 'Create Game' }));
      expect(mockRouterPush).toHaveBeenCalledWith('/games/create');
    });
  });

  describe('delete modal', () => {
    it('should not show delete modal initially', async () => {
      render(<GameListHandler {...createProps()} />);

      await act(async () => {
        await flushPromises();
      });

      expect(
        screen.queryByRole('heading', { name: 'Delete Game ?' })
      ).toBeNull();
    });

    it('should show delete modal when delete menu is pressed', async () => {
      const user = userEvent.setup();
      render(<GameListHandler {...createProps()} />);

      await act(async () => {
        await flushPromises();
      });

      const deleteMenuItems = screen.getAllByRole('button', { name: 'Delete' });
      await user.click(deleteMenuItems[0]);

      expect(
        screen.getByRole('heading', { name: 'Delete Game ?' })
      ).toBeTruthy();
    });

    it('should hide delete modal when cancel is pressed', async () => {
      const user = userEvent.setup();
      render(<GameListHandler {...createProps()} />);

      await act(async () => {
        await flushPromises();
      });

      const deleteMenuItems = screen.getAllByRole('button', { name: 'Delete' });
      await user.click(deleteMenuItems[0]);
      expect(
        screen.getByRole('heading', { name: 'Delete Game ?' })
      ).toBeTruthy();

      await user.click(screen.getByRole('button', { name: 'No' }));

      await act(async () => {
        await flushPromises();
      });

      expect(
        screen.queryByRole('heading', { name: 'Delete Game ?' })
      ).toBeNull();
    });

    it('should refetch game list after successful delete', async () => {
      const user = userEvent.setup();
      const gameRepo = new MockGameRepository();
      render(<GameListHandler {...createProps({ gameRepo })} />);

      await act(async () => {
        await flushPromises();
      });

      expect(screen.getByRole('heading', { name: 'Mock Game 1' })).toBeTruthy();

      const deleteMenuItems = screen.getAllByRole('button', { name: 'Delete' });
      await user.click(deleteMenuItems[0]);
      expect(
        screen.getByRole('heading', { name: 'Delete Game ?' })
      ).toBeTruthy();

      await user.click(screen.getByRole('button', { name: 'Yes' }));

      await act(async () => {
        await flushPromises();
      });

      expect(
        screen.queryByRole('heading', { name: 'Delete Game ?' })
      ).toBeNull();
      expect(screen.getByRole('heading', { name: 'Mock Game 2' })).toBeTruthy();
    });
  });

  describe('navigation', () => {
    it('should navigate to game edit page when edit menu is pressed', async () => {
      const user = userEvent.setup();
      render(<GameListHandler {...createProps()} />);

      await act(async () => {
        await flushPromises();
      });

      const editMenuItems = screen.getAllByRole('button', { name: 'Edit' });
      await user.click(editMenuItems[0]);

      expect(mockRouterPush).toHaveBeenCalledWith('/games/1');
    });

    it('should navigate to game page when item is pressed', async () => {
      const user = userEvent.setup();
      render(<GameListHandler {...createProps()} />);

      await act(async () => {
        await flushPromises();
      });

      await user.click(screen.getByRole('heading', { name: 'Mock Game 1' }));

      expect(mockRouterPush).toHaveBeenCalledWith('/games/1');
    });
  });

  describe('error recovery', () => {
    it('should refetch games when retry button is pressed', async () => {
      const user = userEvent.setup();
      const gameRepo = new MockGameRepository();
      gameRepo.setShouldFail(true);

      render(<GameListHandler {...createProps({ gameRepo })} />);

      await act(async () => {
        await flushPromises();
      });

      expect(
        screen.getByRole('heading', { name: 'Failed to Fetch Games' })
      ).toBeTruthy();

      gameRepo.setShouldFail(false);

      await user.click(screen.getByRole('button', { name: 'Retry' }));

      await act(async () => {
        await flushPromises();
      });

      expect(screen.getByRole('heading', { name: 'Mock Game 1' })).toBeTruthy();
    });
  });

  describe('search UX', () => {
    it('should not show clear button when search is empty', async () => {
      render(<GameListHandler {...createProps()} />);
      await act(async () => {
        await flushPromises();
      });
      expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
    });

    it('should show clear button when search input has text', async () => {
      const user = userEvent.setup();
      render(<GameListHandler {...createProps()} />);
      await act(async () => {
        await flushPromises();
      });

      await user.type(
        screen.getByPlaceholderText('Search Games by Title'),
        'test'
      );

      expect(screen.getByRole('button', { name: 'Clear search' })).toBeTruthy();
    });

    it('should hide clear button after clearing search', async () => {
      const user = userEvent.setup();
      render(<GameListHandler {...createProps()} />);
      await act(async () => {
        await flushPromises();
      });

      await user.type(
        screen.getByPlaceholderText('Search Games by Title'),
        'test'
      );
      expect(screen.getByRole('button', { name: 'Clear search' })).toBeTruthy();

      await user.click(screen.getByRole('button', { name: 'Clear search' }));
      await act(async () => {
        await flushPromises();
      });

      expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
    });

    it('should not show search spinner when data is loaded and no changes pending', async () => {
      render(<GameListHandler {...createProps()} />);
      await act(async () => {
        await flushPromises();
      });
      expect(screen.queryByTestId('search-spinner')).toBeNull();
    });
  });

  describe('role permissions', () => {
    it.each<[Permission, string[]]>([
      ['game.view', []],
      ['game.create', ['/games/create']],
      ['game.update', ['Edit']],
      ['game.delete', ['Delete']],
    ])('with %s shows the actions %j', async (permission, actions) => {
      renderWithPermissions(<GameListHandler {...createProps()} />, [
        'game.view',
        permission,
      ]);
      await act(async () => {
        await flushPromises();
      });

      expect(getShownActions(['Edit', 'Delete'])).toEqual(actions);
    });
  });
});
