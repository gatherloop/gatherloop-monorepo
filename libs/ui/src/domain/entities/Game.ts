import { z } from 'zod';
import { GameCategory } from './GameCategory';

export type Game = {
  id: number;
  title: string;
  description: string;
  imageUrl: string | null;
  category: Pick<GameCategory, 'id' | 'name'>;
  minPlayers: number;
  maxPlayers: number;
  minPlayingMinutes: number;
  maxPlayingMinutes: number;
  minAge: number;
  complexity: number;
  createdAt: string;
};

export type GameForm = {
  title: string;
  description: string;
  imageUrl: string;
  categoryId: number;
  minPlayers: number;
  maxPlayers: number;
  minPlayingMinutes: number;
  maxPlayingMinutes: number;
  minAge: number;
  complexity: number;
};

const isHttpUrl = (value: string) =>
  /^https?:\/\//i.test(value) && z.string().url().safeParse(value).success;

const complexitySchema = z.preprocess(
  (value) => Number(String(value).trim().replace(',', '.')),
  z
    .number({ invalid_type_error: 'Enter a number from 1 to 5' })
    .min(1, 'Enter a number from 1 to 5')
    .max(5, 'Enter a number from 1 to 5')
    .refine((value) => Math.round(value * 10) / 10 === value, {
      message: 'Use at most one decimal, such as 2.5',
    })
);

export const gameFormSchema = z
  .object({
    title: z.string().trim().min(1).max(255),
    description: z.string().trim(),
    imageUrl: z
      .string()
      .trim()
      .max(2048)
      .refine((value) => value === '' || isHttpUrl(value), {
        message: 'Enter a full URL that starts with http or https',
      }),
    categoryId: z.number().min(1, 'Choose a category'),
    minPlayers: z.number().int().min(1),
    maxPlayers: z.number().int().min(1),
    minPlayingMinutes: z.number().int().min(1),
    maxPlayingMinutes: z.number().int().min(1),
    minAge: z.number().int().min(0),
    complexity: complexitySchema,
  })
  .refine(({ minPlayers, maxPlayers }) => maxPlayers >= minPlayers, {
    message: 'Must not be below the minimum players',
    path: ['maxPlayers'],
  })
  .refine(
    ({ minPlayingMinutes, maxPlayingMinutes }) =>
      maxPlayingMinutes >= minPlayingMinutes,
    {
      message: 'Must not be below the minimum playing time',
      path: ['maxPlayingMinutes'],
    }
  ) satisfies z.ZodType<GameForm, z.ZodTypeDef, unknown>;
