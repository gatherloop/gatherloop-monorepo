import { gameCategoryFormSchema } from './GameCategory';

describe('gameCategoryFormSchema', () => {
  it('trims the name', () => {
    expect(gameCategoryFormSchema.parse({ name: '  Adu Bohong ' })).toEqual({
      name: 'Adu Bohong',
    });
  });

  it.each([
    ['an empty name', '', false],
    ['a blank name', '   ', false],
    ['a name of 100 characters', 'a'.repeat(100), true],
    ['a name of 101 characters', 'a'.repeat(101), false],
  ])('checks %s', (_description, name, isValid) => {
    expect(gameCategoryFormSchema.safeParse({ name }).success).toBe(isValid);
  });
});
