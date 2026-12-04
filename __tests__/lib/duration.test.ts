import { formatDuration } from '@/lib/duration';
import { en } from '@/i18n/messages/en';
import { es } from '@/i18n/messages/es';

const say = (messages: Record<string, string>) => (key: string, vars: Record<string, string | number> = {}) =>
  Object.entries(vars).reduce((text, [name, value]) => text.replace(`{${name}}`, String(value)), messages[key] ?? key);

describe('a length of time in words', () => {
  it.each([
    [259_200, '72 hours'],
    [3_600, '1 hour'],
    [14 * 86_400, '14 days'],
    [86_400, '24 hours'],
    [5_400, '90 minutes'],
    [60, '1 minute'],
  ])('%i seconds is "%s"', (seconds, words) => {
    expect(formatDuration(seconds, say(en as any))).toBe(words);
  });

  it('is said in Spanish too', () => {
    expect(formatDuration(259_200, say(es as any))).toBe('72 horas');
    expect(formatDuration(14 * 86_400, say(es as any))).toBe('14 días');
  });
});
