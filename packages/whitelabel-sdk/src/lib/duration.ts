/**
 * A length of time in words, from seconds: "72 hours", "14 days", "90 minutes".
 *
 * Whole days are given as days only above three of them, so the usual dispute window reads
 * "72 hours" here as it does in the emails and everywhere else. The words come from the
 * message catalogue, so this is said in the reader's language.
 */
type Say = (key: any, vars?: Record<string, string | number>) => string;

export function formatDuration(seconds: number, t: Say): string {
  const unit = (count: number, one: string, many: string) => (count === 1 ? t(one) : t(many, { count }));
  if (seconds % 86_400 === 0 && seconds > 3 * 86_400) return unit(seconds / 86_400, 'duration.day', 'duration.days');
  if (seconds % 3_600 === 0) return unit(seconds / 3_600, 'duration.hour', 'duration.hours');
  if (seconds % 60 === 0) return unit(seconds / 60, 'duration.minute', 'duration.minutes');
  return unit(seconds, 'duration.second', 'duration.seconds');
}
