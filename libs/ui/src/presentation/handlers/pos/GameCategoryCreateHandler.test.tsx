import React from 'react';
import { render, screen, act, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GameCategoryCreateHandler } from './GameCategoryCreateHandler';
import {
  MockAuthRepository,
  MockGameCategoryRepository,
  MockProfileRepository,
} from '../../../data/mock';
import {
  AuthLogoutUsecase,
  GameCategoryCreateUsecase,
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

const createProps = (options: { shouldFail?: boolean } = {}) => {
  const gameCategoryRepo = new MockGameCategoryRepository();
  if (options.shouldFail) gameCategoryRepo.setShouldFail(true);
  return {
    authLogoutUsecase: new AuthLogoutUsecase(new MockAuthRepository()),
    profileFindUsecase: new ProfileFindUsecase(new MockProfileRepository()),
    gameCategoryCreateUsecase: new GameCategoryCreateUsecase(gameCategoryRepo),
  };
};

describe('GameCategoryCreateHandler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('form rendering', () => {
    it('should render the create form in loaded state', () => {
      render(<GameCategoryCreateHandler {...createProps()} />);
      expect(screen.getByRole('button', { name: 'Submit' })).toBeTruthy();
    });

    it('should render the name input field', () => {
      render(<GameCategoryCreateHandler {...createProps()} />);
      expect(screen.getByRole('textbox', { name: 'Name' })).toBeTruthy();
    });
  });

  describe('navigation', () => {
    it('should navigate to "/game-categories" after successful creation', async () => {
      const user = userEvent.setup();
      render(<GameCategoryCreateHandler {...createProps()} />);

      await user.type(
        screen.getByRole('textbox', { name: 'Name' }),
        'New Game Category'
      );
      await user.click(screen.getByRole('button', { name: 'Submit' }));

      await act(async () => {
        await flushPromises();
      });

      expect(mockRouterPush).toHaveBeenCalledWith('/game-categories');
    });

    it('should not navigate when creation fails', async () => {
      const user = userEvent.setup();
      render(
        <GameCategoryCreateHandler {...createProps({ shouldFail: true })} />
      );

      await user.type(
        screen.getByRole('textbox', { name: 'Name' }),
        'New Game Category'
      );
      await user.click(screen.getByRole('button', { name: 'Submit' }));

      await act(async () => {
        await flushPromises();
      });

      expect(mockRouterPush).not.toHaveBeenCalled();
    });

    it('should not navigate when name field is empty (validation fails)', async () => {
      const user = userEvent.setup();
      render(<GameCategoryCreateHandler {...createProps()} />);

      await user.click(screen.getByRole('button', { name: 'Submit' }));

      await act(async () => {
        await flushPromises();
      });

      expect(mockRouterPush).not.toHaveBeenCalled();
    });

    it('should not navigate without any user interaction', async () => {
      render(<GameCategoryCreateHandler {...createProps()} />);

      await act(async () => {
        await flushPromises();
      });

      expect(mockRouterPush).not.toHaveBeenCalled();
    });
  });

  describe('validation', () => {
    it('should show error message when name field is empty and submit is clicked', async () => {
      const user = userEvent.setup();
      render(<GameCategoryCreateHandler {...createProps()} />);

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
    it('should disable submit button and show spinner while submitting', async () => {
      const user = userEvent.setup();
      let resolveCreate!: () => void;
      const gameCategoryRepo = new MockGameCategoryRepository();
      jest.spyOn(gameCategoryRepo, 'createGameCategory').mockImplementation(
        () =>
          new Promise<void>((resolve) => {
            resolveCreate = resolve;
          })
      );

      render(
        <GameCategoryCreateHandler
          authLogoutUsecase={new AuthLogoutUsecase(new MockAuthRepository())}
          profileFindUsecase={
            new ProfileFindUsecase(new MockProfileRepository())
          }
          gameCategoryCreateUsecase={
            new GameCategoryCreateUsecase(gameCategoryRepo)
          }
        />
      );

      await user.type(
        screen.getByRole('textbox', { name: 'Name' }),
        'New Game Category'
      );
      await user.click(screen.getByRole('button', { name: 'Submit' }));
      await act(async () => {
        await flushPromises();
      });

      await waitFor(() =>
        expect(
          (screen.getByRole('button', { name: 'Submit' }) as HTMLButtonElement)
            .disabled
        ).toBe(true)
      );
      expect(screen.getByTestId('spinner')).toBeTruthy();

      await act(async () => {
        resolveCreate();
        await flushPromises();
      });

      expect(screen.queryByTestId('spinner')).toBeNull();
      expect(mockRouterPush).toHaveBeenCalledWith('/game-categories');
    });

    it('should not disable submit button before any interaction', () => {
      render(<GameCategoryCreateHandler {...createProps()} />);
      expect(
        (screen.getByRole('button', { name: 'Submit' }) as HTMLButtonElement)
          .disabled
      ).toBe(false);
    });
  });

  describe('toast notifications', () => {
    it('should show toast error message when creation fails', async () => {
      const user = userEvent.setup();
      render(
        <GameCategoryCreateHandler {...createProps({ shouldFail: true })} />
      );

      await user.type(
        screen.getByRole('textbox', { name: 'Name' }),
        'New Game Category'
      );
      await user.click(screen.getByRole('button', { name: 'Submit' }));

      await act(async () => {
        await flushPromises();
      });

      expect(mockToastShow).toHaveBeenCalledWith('Create Game Category Error');
    });
  });

  describe('error banner', () => {
    it('should show error banner when creation fails', async () => {
      const user = userEvent.setup();
      render(
        <GameCategoryCreateHandler {...createProps({ shouldFail: true })} />
      );

      await user.type(
        screen.getByRole('textbox', { name: 'Name' }),
        'New Game Category'
      );
      await user.click(screen.getByRole('button', { name: 'Submit' }));

      await act(async () => {
        await flushPromises();
      });

      expect(
        screen.getByText('Failed to submit. Please try again.')
      ).toBeTruthy();
    });

    it('should explain that the name is already used', async () => {
      const user = userEvent.setup();
      const gameCategoryRepo = new MockGameCategoryRepository();
      gameCategoryRepo.setRejection('Game category name already exists');
      render(
        <GameCategoryCreateHandler
          {...createProps()}
          gameCategoryCreateUsecase={
            new GameCategoryCreateUsecase(gameCategoryRepo)
          }
        />
      );

      await user.type(
        screen.getByRole('textbox', { name: 'Name' }),
        'Mock Game Category 1'
      );
      await user.click(screen.getByRole('button', { name: 'Submit' }));
      await act(async () => {
        await flushPromises();
      });

      expect(
        screen.getByText('Game category name already exists')
      ).toBeTruthy();
      expect(mockRouterPush).not.toHaveBeenCalled();
    });

    it('should not show error banner before any submission', () => {
      render(<GameCategoryCreateHandler {...createProps()} />);
      expect(
        screen.queryByText('Failed to submit. Please try again.')
      ).toBeNull();
    });
  });
});
