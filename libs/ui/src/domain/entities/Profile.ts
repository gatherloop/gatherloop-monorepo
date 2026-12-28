import { z } from 'zod';

export type Profile = {
  id: number;
  username: string;
  name: string;
  createdAt: string;
};

export type ProfileForm = {
  username: string;
  name: string;
};

export const profileFormSchema = z.object({
  username: z.string().min(1),
  name: z.string().min(1),
}) satisfies z.ZodType<ProfileForm>;
