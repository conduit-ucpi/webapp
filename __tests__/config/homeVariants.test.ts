import fs from 'fs';
import path from 'path';
import { HOME_VARIANT_B_SHARE, isHomePath, variantForInAppArrival } from '@/config/homeVariants';

// jsdom's performance has no navigation entries, so the test supplies the tab's address.
function loadedAt(url: string | null) {
  (performance as { getEntriesByType?: unknown }).getEntriesByType = () => (url ? [{ name: url }] : []);
}

describe('homepage variants', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    delete (performance as { getEntriesByType?: unknown }).getEntriesByType;
  });

  it('counts / and each variant as the homepage', () => {
    expect(['/', '/a', '/b'].map(isHomePath)).toEqual([true, true, true]);
    expect(isHomePath('/faq')).toBe(false);
  });

  it('sends a visitor who arrived on a variant back to it', () => {
    loadedAt('https://stabledrop.me/b/?utm_source=x');
    expect(variantForInAppArrival()).toBe('/b');
  });

  it('picks a variant for a visitor who arrived on another page, in the split\'s proportions', () => {
    loadedAt('https://stabledrop.me/faq/');
    // Just under B's share is B; at or over it is A. With a share of 0, nobody gets B.
    jest.spyOn(Math, 'random').mockReturnValue(HOME_VARIANT_B_SHARE);
    expect(variantForInAppArrival()).toBe('/a');
    if (HOME_VARIANT_B_SHARE > 0) {
      jest.spyOn(Math, 'random').mockReturnValue(HOME_VARIANT_B_SHARE / 2);
      expect(variantForInAppArrival()).toBe('/b');
    }
  });

  it('gives the Cloudflare split the same share', () => {
    const worker = fs.readFileSync(path.join(__dirname, '..', '..', 'public', '_worker.js'), 'utf8');
    expect(Number(/const SHARE_B = ([\d.]+);/.exec(worker)?.[1])).toBe(HOME_VARIANT_B_SHARE);
  });

  it('leaves alone a page loaded at / itself, and a browser that cannot say', () => {
    loadedAt('http://localhost:3000/');
    expect(variantForInAppArrival()).toBeNull();
    loadedAt(null);
    expect(variantForInAppArrival()).toBeNull();
  });
});
