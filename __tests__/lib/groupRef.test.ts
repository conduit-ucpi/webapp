import { groupRefFrom, GROUP_REF_STORAGE_KEY } from '@/lib/groupRef';

function memoryStorage(initial: Record<string, string> = {}) {
  const items = { ...initial };
  return {
    items,
    getItem: (key: string) => (key in items ? items[key] : null),
    setItem: (key: string, value: string) => {
      items[key] = value;
    },
  };
}

describe('groupRefFrom: the group link a /create visit came through', () => {
  it('takes a slug from the link and keeps it for after sign-in', () => {
    const storage = memoryStorage();
    expect(groupRefFrom('crypto-traders-uk', storage)).toBe('crypto-traders-uk');
    expect(storage.items[GROUP_REF_STORAGE_KEY]).toBe('crypto-traders-uk');
  });

  it('with no ref in the link, uses the one kept earlier in this visit', () => {
    expect(groupRefFrom(undefined, memoryStorage({ [GROUP_REF_STORAGE_KEY]: 'group-a' }))).toBe('group-a');
  });

  it('a new ref in the link replaces the kept one', () => {
    const storage = memoryStorage({ [GROUP_REF_STORAGE_KEY]: 'group-a' });
    expect(groupRefFrom('group-b', storage)).toBe('group-b');
    expect(storage.items[GROUP_REF_STORAGE_KEY]).toBe('group-b');
  });

  it.each(['Group-A', 'a', 'x'.repeat(65), 'two words', '<script>', ['a', 'b']])(
    'ignores %p, which is not a slug, and keeps nothing',
    (bad) => {
      const storage = memoryStorage();
      expect(groupRefFrom(bad, storage)).toBeNull();
      expect(storage.items).toEqual({});
    }
  );

  it('ignores a kept value that is not a slug', () => {
    expect(groupRefFrom(undefined, memoryStorage({ [GROUP_REF_STORAGE_KEY]: 'Not A Slug' }))).toBeNull();
  });

  it('works with no storage at all, and when storage throws', () => {
    expect(groupRefFrom('group-a', null)).toBe('group-a');
    const throwing = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    };
    expect(groupRefFrom('group-a', throwing)).toBe('group-a');
    expect(groupRefFrom(undefined, throwing)).toBeNull();
  });
});
