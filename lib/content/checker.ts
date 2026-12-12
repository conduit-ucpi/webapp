/**
 * The checks every content file is held to, whatever it describes: a landing page
 * (./landingPages.ts) or one of the site-wide files (./siteContent.ts).
 *
 * No filesystem here, so the site-wide files can be checked again where they are bundled.
 *
 * ⚠️ THIS IS THE GATE BETWEEN CONTENT AND THE SITE (see ./types.ts). Loosening a check here is a
 *    decision about what an editor outside engineering can put on stabledrop.me.
 */

export const SEGMENT = /^[a-z0-9-]+$/;
const MARKDOWN_LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;

/** A link a page may carry: within the site, to an https address, or an email. Nothing else runs or loads. */
export function isSafeHref(href: string): boolean {
  if (/[\u0000- ]/.test(href)) return false;
  if (href.startsWith('/')) return !href.startsWith('//') && !href.includes('\\');
  return /^https:\/\/[^/]/.test(href) || /^mailto:[^@\s]+@[^@\s]+$/.test(href);
}

export class Checker {
  constructor(private file: string) {}

  fail(where: string, problem: string): never {
    throw new Error(`${this.file}: ${where} ${problem}`);
  }

  object(value: unknown, where: string, required: string[], optional: string[] = []): Record<string, unknown> {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) this.fail(where, 'must be an object');
    const obj = value as Record<string, unknown>;
    for (const key of required) if (!(key in obj)) this.fail(`${where}.${key}`, 'is missing');
    for (const key of Object.keys(obj)) {
      if (!required.includes(key) && !optional.includes(key)) this.fail(`${where}.${key}`, 'is not a field a page has');
    }
    return obj;
  }

  list(value: unknown, where: string, min = 0): unknown[] {
    if (!Array.isArray(value)) this.fail(where, 'must be a list');
    if (value.length < min) this.fail(where, `needs at least ${min}`);
    return value;
  }

  text(value: unknown, where: string): string {
    if (typeof value !== 'string' || value.trim() === '') this.fail(where, 'must be text, and not empty');
    return value;
  }

  /** Text that is drawn as Markdown: every link in it has to be one a page may carry. */
  markdown(value: unknown, where: string): string {
    const text = this.text(value, where);
    return this.links(text, where);
  }

  /** A table cell: Markdown like any other, except that a corner or a gap may be left blank. */
  cell(value: unknown, where: string): string {
    if (typeof value !== 'string') this.fail(where, 'must be text');
    return this.links(value, where);
  }

  private links(text: string, where: string): string {
    Array.from(text.matchAll(MARKDOWN_LINK)).forEach((m) => {
      if (!isSafeHref(m[2])) this.fail(where, `links to "${m[2]}", which is not a /path, an https:// address or a mailto:`);
    });
    return text;
  }

  href(value: unknown, where: string): string {
    const href = this.text(value, where);
    if (!isSafeHref(href)) this.fail(where, `is "${href}", which is not a /path, an https:// address or a mailto:`);
    return href;
  }

  /** A yes or no. */
  bool(value: unknown, where: string): boolean {
    if (typeof value !== 'boolean') this.fail(where, 'must be true or false');
    return value;
  }

  anchor(value: unknown, where: string): string {
    const id = this.text(value, where);
    if (!SEGMENT.test(id)) this.fail(where, `is "${id}": an anchor is lower-case letters, digits and hyphens`);
    return id;
  }
}
