/**
 * What a visitor chose from the "Try Stabledrop" / "Open app" dropdown, as one log line. Public and
 * signed out, so what matters is that only known values reach the log and that it is rate-limited.
 */

import { createMocks } from 'node-mocks-http';
import handler from '@/pages/api/telemetry/try-choice';
import { TRY_CHOICES } from '@/lib/tryChoices';

const post = (body: unknown, headers: Record<string, string> = {}) =>
  createMocks({ method: 'POST', body: body as any, headers: { 'x-forwarded-for': '203.0.113.1', ...headers } });

describe('POST /api/telemetry/try-choice', () => {
  let log: jest.SpyInstance;
  beforeEach(() => {
    log = jest.spyOn(console, 'log').mockImplementation(() => {});
  });
  afterEach(() => log.mockRestore());

  it.each(TRY_CHOICES)('logs the choice %s, where it was made and the visitor country, and answers 204', (choice) => {
    const { req, res } = post(
      { choice, place: 'hero', page: '/' },
      { 'x-forwarded-for': `198.51.100.${TRY_CHOICES.indexOf(choice) + 1}`, 'cf-ipcountry': 'GB', 'cf-region-code': 'ENG' }
    );
    handler(req as any, res as any);
    expect(res._getStatusCode()).toBe(204);
    expect(log).toHaveBeenCalledWith(`TRY CHOICE ${choice}: place hero page / country GB region ENG`);
  });

  it('says unknown for a place, page or location it cannot vouch for, so nothing forged reaches the log', () => {
    const { req, res } = post({ choice: 'send', place: 'footer\nFAKE LINE', page: 'https://evil.example/x' }, { 'cf-ipcountry': 'XX' });
    handler(req as any, res as any);
    expect(res._getStatusCode()).toBe(204);
    expect(log).toHaveBeenCalledWith('TRY CHOICE send: place unknown page unknown country unknown region unknown');
  });

  it('refuses a choice that is not on the list, and writes nothing', () => {
    const { req, res } = post({ choice: 'steal-funds', place: 'hero', page: '/' });
    handler(req as any, res as any);
    expect(res._getStatusCode()).toBe(400);
    expect(log).not.toHaveBeenCalled();
  });

  it('only takes POST', () => {
    const { req, res } = createMocks({ method: 'GET' });
    handler(req as any, res as any);
    expect(res._getStatusCode()).toBe(405);
    expect(log).not.toHaveBeenCalled();
  });

  it('stops writing lines past 120 an hour from one address, and still answers 204', () => {
    for (let i = 0; i < 120; i++) handler(post({ choice: 'send' }, { 'x-forwarded-for': '192.0.2.77' }).req as any, post({}).res as any);
    expect(log).toHaveBeenCalledTimes(120);
    const { req, res } = post({ choice: 'send' }, { 'x-forwarded-for': '192.0.2.77' });
    handler(req as any, res as any);
    expect(res._getStatusCode()).toBe(204);
    expect(log).toHaveBeenCalledTimes(120);
  });
});
