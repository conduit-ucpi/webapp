import { isHomePath, variantForInAppArrival } from '@/config/homeVariants';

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

  it('picks a variant at random for a visitor who arrived on another page', () => {
    loadedAt('https://stabledrop.me/faq/');
    jest.spyOn(Math, 'random').mockReturnValue(0.1);
    expect(variantForInAppArrival()).toBe('/a');
    jest.spyOn(Math, 'random').mockReturnValue(0.9);
    expect(variantForInAppArrival()).toBe('/b');
  });

  it('leaves alone a page loaded at / itself, and a browser that cannot say', () => {
    loadedAt('http://localhost:3000/');
    expect(variantForInAppArrival()).toBeNull();
    loadedAt(null);
    expect(variantForInAppArrival()).toBeNull();
  });
});
