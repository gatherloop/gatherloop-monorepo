// eslint-disable-next-line @nx/enforce-module-boundaries
import { Game as ApiGame, GameRequest } from '../../../../api-contract/src';
import { Game, GameForm } from '../../domain';

export function toGame(game: ApiGame): Game {
  return {
    id: game.id,
    category: game.category,
    imageUrl: game.imageUrl ?? null,
    createdAt: game.createdAt,
    title: game.title,
    description: game.description,
    minPlayers: game.minPlayers,
    maxPlayers: game.maxPlayers,
    minPlayingMinutes: game.minPlayingMinutes,
    maxPlayingMinutes: game.maxPlayingMinutes,
    minAge: game.minAge,
    complexity: game.complexity,
  };
}

export function toApiGame(form: GameForm): GameRequest {
  return {
    categoryId: form.categoryId,
    imageUrl: form.imageUrl || undefined,
    title: form.title,
    description: form.description,
    minPlayers: form.minPlayers,
    maxPlayers: form.maxPlayers,
    minPlayingMinutes: form.minPlayingMinutes,
    maxPlayingMinutes: form.maxPlayingMinutes,
    minAge: form.minAge,
    complexity: form.complexity,
  };
}
