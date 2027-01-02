import React from 'react';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GameCategoryListHandler } from './GameCategoryListHandler';
import {
  MockAuthRepository,
  MockGameCategoryRepository,
  MockProfileRepository,
} from '../../../data/mock';
import {
  AuthLogoutUsecase,
  GameCategoryDeleteUsecase,
  GameCategoryListUsecase,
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

const mockToastShow = jest.fn();
jest.mock('@tamagui/toast', () => ({
  useToastController: () => ({ show: mockToastShow }),
}));

const createProps = (
  options: {
    gameCategoryRepo?: MockGameCategoryRepository;
    authRepo?: MockAuthRepository;
  } = {}
) => {
  const gameCategoryRepo =
    options.gameCategoryRepo ?? new MockGameCategoryRepository();
  const authRepo = options.authRepo ?? new MockAuthRepository();
  return {
    authLogoutUsecase: new AuthLogoutUsecase(authRepo),
    profileFindUsecase: new ProfileFindUsecase(new MockProfileRepository()),
    gameCategoryListUsecase: new GameCategoryListUsecase(gameCategoryRepo, {
      gameCategories: [],
    }),
    gameCategoryDeleteUsecase: new GameCategoryDeleteUsecase(gameCategoryRepo),
  };
};

describe('GameCategoryListHandler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('loading and data states', () => {
    it('should show skeleton list during initial loading', async () => {
      render(<GameCategoryListHandler {...createProps()} />);
      expect(screen.getByTestId('skeleton-list')).toBeTruthy();
      await act(async () => {
        await flushPromises();
      });
    });

    it('should show game category list after successful fetch', async () => {
      render(<GameCategoryListHandler {...createProps()} />);

      await act(async () => {
        await flushPromises();
      });

      expect(
        screen.getByRole('heading', { name: 'Mock Game Category 1' })
      ).toBeTruthy();
      expect(
        screen.getByRole('heading', { name: 'Mock Game Category 2' })
      ).toBeTruthy();
    });

    it('should show how many games each category has', async () => {
      render(<GameCategoryListHandler {...createProps()} />);

      await act(async () => {
        await flushPromises();
      });

      expect(screen.getByText('1 game')).toBeTruthy();
      expect(screen.getByText('0 games')).toBeTruthy();
    });

    it('should show error state when fetch fails', async () => {
      const gameCategoryRepo = new MockGameCategoryRepository();
      gameCategoryRepo.setShouldFail(true);

      render(
        <GameCategoryListHandler {...createProps({ gameCategoryRepo })} />
      );

      await act(async () => {
        await flushPromises();
      });

      expect(
        screen.getByRole('heading', { name: 'Failed to Fetch Game Categories' })
      ).toBeTruthy();
    });

    it('should not show skeleton after data is loaded', async () => {
      render(<GameCategoryListHandler {...createProps()} />);

      await act(async () => {
        await flushPromises();
      });

      expect(screen.queryByTestId('skeleton-list')).toBeNull();
    });

    it('should preserve list content during revalidation after delete', async () => {
      const user = userEvent.setup();
      render(<GameCategoryListHandler {...createProps()} />);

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

    it('should show empty state when no gameCategories exist', async () => {
      const gameCategoryRepo = new MockGameCategoryRepository();
      gameCategoryRepo.gameCategories = [];

      render(
        <GameCategoryListHandler {...createProps({ gameCategoryRepo })} />
      );

      await act(async () => {
        await flushPromises();
      });

      expect(
        screen.getByRole('heading', { name: 'Oops, Game Category is Empty' })
      ).toBeTruthy();
    });

    it('should show create CTA button in empty state', async () => {
      const gameCategoryRepo = new MockGameCategoryRepository();
      gameCategoryRepo.gameCategories = [];
      render(
        <GameCategoryListHandler {...createProps({ gameCategoryRepo })} />
      );
      await act(async () => {
        await flushPromises();
      });
      expect(
        screen.getByRole('button', { name: 'Create Game Category' })
      ).toBeTruthy();
    });

    it('should navigate to create page when CTA button is pressed', async () => {
      const user = userEvent.setup();
      const gameCategoryRepo = new MockGameCategoryRepository();
      gameCategoryRepo.gameCategories = [];
      render(
        <GameCategoryListHandler {...createProps({ gameCategoryRepo })} />
      );
      await act(async () => {
        await flushPromises();
      });
      await user.click(
        screen.getByRole('button', { name: 'Create Game Category' })
      );
      expect(mockRouterPush).toHaveBeenCalledWith('/game-categories/create');
    });
  });

  describe('delete modal', () => {
    it('should not show delete modal initially', async () => {
      render(<GameCategoryListHandler {...createProps()} />);

      await act(async () => {
        await flushPromises();
      });

      expect(
        screen.queryByRole('heading', { name: 'Delete Game Category ?' })
      ).toBeNull();
    });

    it('should show delete modal when delete menu is pressed', async () => {
      const user = userEvent.setup();
      render(<GameCategoryListHandler {...createProps()} />);

      await act(async () => {
        await flushPromises();
      });

      const deleteMenuItems = screen.getAllByRole('button', { name: 'Delete' });
      await user.click(deleteMenuItems[0]);

      expect(
        screen.getByRole('heading', { name: 'Delete Game Category ?' })
      ).toBeTruthy();
    });

    it('should hide delete modal when cancel is pressed', async () => {
      const user = userEvent.setup();
      render(<GameCategoryListHandler {...createProps()} />);

      await act(async () => {
        await flushPromises();
      });

      const deleteMenuItems = screen.getAllByRole('button', { name: 'Delete' });
      await user.click(deleteMenuItems[0]);
      expect(
        screen.getByRole('heading', { name: 'Delete Game Category ?' })
      ).toBeTruthy();

      await user.click(screen.getByRole('button', { name: 'No' }));

      await act(async () => {
        await flushPromises();
      });

      expect(
        screen.queryByRole('heading', { name: 'Delete Game Category ?' })
      ).toBeNull();
    });

    it('should disable Yes button and show spinner during deletion', async () => {
      const user = userEvent.setup();
      let resolveDelete!: () => void;
      const gameCategoryRepo = new MockGameCategoryRepository();
      jest.spyOn(gameCategoryRepo, 'deleteGameCategoryById').mockImplementation(
        () =>
          new Promise<void>((resolve) => {
            resolveDelete = resolve;
          })
      );

      render(
        <GameCategoryListHandler {...createProps({ gameCategoryRepo })} />
      );

      await act(async () => {
        await flushPromises();
      });

      const deleteMenuItems = screen.getAllByRole('button', { name: 'Delete' });
      await user.click(deleteMenuItems[0]);
      await user.click(screen.getByRole('button', { name: 'Yes' }));

      expect(
        (screen.getByRole('button', { name: 'Yes' }) as HTMLButtonElement)
          .disabled
      ).toBe(true);
      expect(screen.getByTestId('spinner')).toBeTruthy();

      await act(async () => {
        resolveDelete();
        await flushPromises();
      });

      expect(screen.queryByTestId('spinner')).toBeNull();
    });

    it('should refetch game category list after successful delete', async () => {
      const user = userEvent.setup();
      const gameCategoryRepo = new MockGameCategoryRepository();
      render(
        <GameCategoryListHandler {...createProps({ gameCategoryRepo })} />
      );

      await act(async () => {
        await flushPromises();
      });

      expect(
        screen.getByRole('heading', { name: 'Mock Game Category 1' })
      ).toBeTruthy();

      const deleteMenuItems = screen.getAllByRole('button', { name: 'Delete' });
      await user.click(deleteMenuItems[0]);
      expect(
        screen.getByRole('heading', { name: 'Delete Game Category ?' })
      ).toBeTruthy();

      await user.click(screen.getByRole('button', { name: 'Yes' }));

      await act(async () => {
        await flushPromises();
      });

      expect(
        screen.queryByRole('heading', { name: 'Delete Game Category ?' })
      ).toBeNull();
      expect(
        screen.getByRole('heading', { name: 'Mock Game Category 2' })
      ).toBeTruthy();
    });

    it('should show why the API refused to delete', async () => {
      const user = userEvent.setup();
      const gameCategoryRepo = new MockGameCategoryRepository();
      gameCategoryRepo.setRejection('Game category is still in use');
      render(
        <GameCategoryListHandler {...createProps({ gameCategoryRepo })} />
      );
      await act(async () => {
        await flushPromises();
      });

      await user.click(screen.getAllByRole('button', { name: 'Delete' })[0]);
      await user.click(screen.getByRole('button', { name: 'Yes' }));
      await act(async () => {
        await flushPromises();
      });

      expect(mockToastShow).toHaveBeenCalledWith(
        'Game category is still in use'
      );
      expect(
        screen.getByRole('heading', { name: 'Mock Game Category 1' })
      ).toBeTruthy();
    });
  });

  describe('navigation', () => {
    it('should navigate to game category edit page when edit menu is pressed', async () => {
      const user = userEvent.setup();
      render(<GameCategoryListHandler {...createProps()} />);

      await act(async () => {
        await flushPromises();
      });

      const editMenuItems = screen.getAllByRole('button', { name: 'Edit' });
      await user.click(editMenuItems[0]);

      expect(mockRouterPush).toHaveBeenCalledWith('/game-categories/1');
    });

    it('should navigate to game category page when item is pressed', async () => {
      const user = userEvent.setup();
      render(<GameCategoryListHandler {...createProps()} />);

      await act(async () => {
        await flushPromises();
      });

      await user.click(
        screen.getByRole('heading', { name: 'Mock Game Category 1' })
      );

      expect(mockRouterPush).toHaveBeenCalledWith('/game-categories/1');
    });
  });

  describe('error recovery', () => {
    it('should refetch game categories when retry button is pressed', async () => {
      const user = userEvent.setup();
      const gameCategoryRepo = new MockGameCategoryRepository();
      gameCategoryRepo.setShouldFail(true);

      render(
        <GameCategoryListHandler {...createProps({ gameCategoryRepo })} />
      );

      await act(async () => {
        await flushPromises();
      });

      expect(
        screen.getByRole('heading', { name: 'Failed to Fetch Game Categories' })
      ).toBeTruthy();

      gameCategoryRepo.setShouldFail(false);

      await user.click(screen.getByRole('button', { name: 'Retry' }));

      await act(async () => {
        await flushPromises();
      });

      expect(
        screen.getByRole('heading', { name: 'Mock Game Category 1' })
      ).toBeTruthy();
    });
  });

  describe('role permissions', () => {
    it.each<[Permission, string[]]>([
      ['game_category.view', []],
      ['game_category.create', ['/game-categories/create']],
      ['game_category.update', ['Edit']],
      ['game_category.delete', ['Delete']],
    ])('with %s shows the actions %j', async (permission, actions) => {
      renderWithPermissions(<GameCategoryListHandler {...createProps()} />, [
        'game_category.view',
        permission,
      ]);
      await act(async () => {
        await flushPromises();
      });

      expect(getShownActions(['Edit', 'Delete'])).toEqual(actions);
    });
  });
});
