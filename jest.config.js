const nextJest = require('next/jest')

const createJestConfig = nextJest({
  dir: './',
})

const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jsdom',
  moduleNameMapper: {
    // Mirrors the tsconfig paths order: SDK first, app second.
    '^@/(.*)$': ['<rootDir>/packages/whitelabel-sdk/src/$1', '<rootDir>/$1'],
    // The white-label SDK is a workspace consumed as source, so tests resolve it
    // the same way the app does rather than through a build artefact.
    '^@conduit-ucpi/whitelabel-sdk$': '<rootDir>/packages/whitelabel-sdk/src/index.ts',
    '^@conduit-ucpi/whitelabel-sdk/(.*)$': '<rootDir>/packages/whitelabel-sdk/src/$1',
    // Mock Wagmi and related ES modules
    '^wagmi$': '<rootDir>/__mocks__/wagmi.js',
    '^wagmi/chains$': '<rootDir>/__mocks__/wagmi-chains.js',
    '^wagmi/(.*)$': '<rootDir>/__mocks__/wagmi.js',
    '^@wagmi/core$': '<rootDir>/__mocks__/wagmi-core.js',
    '^@wagmi/connectors$': '<rootDir>/__mocks__/wagmi-connectors.js',
    '^@wagmi/chains$': '<rootDir>/__mocks__/wagmi-chains.js',
    '^viem$': '<rootDir>/__mocks__/viem.js',
    '^viem/(.*)$': '<rootDir>/__mocks__/viem.js',
    '^@tanstack/react-query$': '<rootDir>/__mocks__/tanstack-react-query.js',
    // Mock Reown AppKit controllers for Jest
    '^@reown/appkit-controllers$': '<rootDir>/__mocks__/reown-appkit-controllers.js',
    // Mock Reown AppKit SIWX for Jest
    '^@reown/appkit-siwx$': '<rootDir>/__mocks__/reown-appkit-siwx.js',
  },
  // `next build` (output: standalone) copies packages/whitelabel-sdk and __mocks__ into
  // .next/standalone. next/jest keeps .next out of the test paths but not out of the haste
  // module map, so after a local build every `@conduit-ucpi/whitelabel-sdk` lookup finds two
  // packages and the suite refuses to run. Keep the build out of the map.
  // Build output holds copies of this repo (package.json, __mocks__), which Jest would otherwise
  // take for second packages of the same name. .local-stack/ is the local stack's server build
  // (npm run local:up); out/ is the static export.
  modulePathIgnorePatterns: ['<rootDir>/.next/', '<rootDir>/.local-stack/', '<rootDir>/out/'],
  // Increase timeout for Web3Auth crypto operations
  testTimeout: 30000,
  // Reduce concurrent workers to prevent crypto conflicts
  maxWorkers: 2,
  // Add additional configuration for better stability
  workerIdleMemoryLimit: '1GB',
}

module.exports = createJestConfig(customJestConfig)