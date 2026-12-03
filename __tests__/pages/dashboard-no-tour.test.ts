import fs from 'fs';
import path from 'path';

/**
 * The dashboard has no onboarding tour. It dimmed the whole page a second after a first visit and
 * put its tooltip wherever the target had been before the page scrolled, often off screen, so
 * what people saw was an unexplained black overlay. Removed on 3 Dec 2026.
 */
describe('dashboard: no tour overlay', () => {
  const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), 'utf8');

  it('neither the dashboard nor the app shell mounts a tour', () => {
    for (const file of ['packages/whitelabel-sdk/src/pages/DashboardPage.tsx', 'packages/whitelabel-sdk/src/components/dashboard/EnhancedDashboard.tsx', 'components/ClientOnlyApp.tsx']) {
      expect(read(file)).not.toMatch(/Tour\b|data-tour/);
    }
  });

  it('the tour components are gone', () => {
    const dir = path.join(process.cwd(), 'packages/whitelabel-sdk/src/components/onboarding');
    const left = fs.existsSync(dir) ? fs.readdirSync(dir) : [];
    expect(left.filter((name) => /Tour/.test(name))).toEqual([]);
  });
});
