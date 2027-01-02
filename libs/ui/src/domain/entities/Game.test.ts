import { GameForm, gameFormSchema } from './Game';

const validForm: GameForm = {
  title: 'Coup',
  description: 'Bluff your way to power',
  imageUrl: 'https://example.com/coup.png',
  categoryId: 1,
  minPlayers: 2,
  maxPlayers: 6,
  minPlayingMinutes: 10,
  maxPlayingMinutes: 15,
  minAge: 10,
  complexity: 1.4,
};

const getErrors = (values: Record<string, unknown>) => {
  const result = gameFormSchema.safeParse({ ...validForm, ...values });
  return result.success
    ? []
    : result.error.issues.map(({ path }) => path.join('.'));
};

describe('gameFormSchema', () => {
  it('keeps valid values and trims texts', () => {
    expect(
      gameFormSchema.parse({
        ...validForm,
        title: ' Coup ',
        imageUrl: ' https://example.com/coup.png ',
      })
    ).toEqual(validForm);
  });

  it.each<[string, Record<string, unknown>]>([
    ['no image', { imageUrl: '' }],
    ['no description', { description: '' }],
    [
      'the lowest numbers',
      {
        minPlayers: 1,
        maxPlayers: 1,
        minPlayingMinutes: 1,
        maxPlayingMinutes: 1,
        minAge: 0,
        complexity: 1,
      },
    ],
  ])('accepts %s', (_description, values) => {
    expect(getErrors(values)).toEqual([]);
  });

  it.each<[string, Record<string, unknown>, string]>([
    ['a blank title', { title: ' ' }, 'title'],
    ['a title of 256 characters', { title: 'a'.repeat(256) }, 'title'],
    ['no category', { categoryId: 0 }, 'categoryId'],
    ['an image that is not a URL', { imageUrl: 'coup.png' }, 'imageUrl'],
    ['an image that is not http', { imageUrl: 'ftp://a.com/b' }, 'imageUrl'],
    ['no players', { minPlayers: 0 }, 'minPlayers'],
    ['max players below min', { maxPlayers: 1 }, 'maxPlayers'],
    ['no playing time', { minPlayingMinutes: 0 }, 'minPlayingMinutes'],
    [
      'max playing time below min',
      { maxPlayingMinutes: 9 },
      'maxPlayingMinutes',
    ],
    ['a negative age', { minAge: -1 }, 'minAge'],
    ['complexity below 1', { complexity: '0.9' }, 'complexity'],
    ['complexity above 5', { complexity: '5.1' }, 'complexity'],
    ['complexity with two decimals', { complexity: '2.25' }, 'complexity'],
    ['empty complexity', { complexity: '' }, 'complexity'],
    ['complexity that is not a number', { complexity: 'hard' }, 'complexity'],
  ])('rejects %s', (_description, values, field) => {
    expect(getErrors(values)).toEqual([field]);
  });

  it.each([
    ['2.3', 2.3],
    ['2,3', 2.3],
    [' 4 ', 4],
  ])('reads the typed complexity %p as %p', (complexity, expected) => {
    expect(gameFormSchema.parse({ ...validForm, complexity }).complexity).toBe(
      expected
    );
  });
});
