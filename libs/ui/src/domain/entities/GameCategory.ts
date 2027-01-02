import { z } from 'zod';

export type GameCategory = {
  id: number;
  name: string;
  gameCount: number;
  createdAt: string;
};

export type GameCategoryForm = {
  name: string;
};

export const gameCategoryFormSchema = z.object({
  name: z.string().trim().min(1).max(100),
}) satisfies z.ZodType<GameCategoryForm>;
