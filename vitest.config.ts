import { fileURLToPath } from 'node:url';

import { defineConfig, mergeConfig } from 'vitest/config';

import viteConfig from './vite.config.ts';

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      globals: true,
      environment: 'happy-dom',
      setupFiles: [fileURLToPath(new URL('./src/main/webapp/app/setup-tests.ts', import.meta.url))],
      reporters: ['default', 'vitest-sonar-reporter'],
      outputFile: {
        'vitest-sonar-reporter': fileURLToPath(new URL('./target/test-results/TESTS-results-vitest.xml', import.meta.url)),
      },
      coverage: {
        provider: 'v8',
        // lcov writes the lcov.info that Sonar reads, with its HTML report.
        reporter: ['text', 'lcov'],
        thresholds: {
          statements: 95,
          branches: 95,
          functions: 95,
          lines: 95,
        },
        reportsDirectory: fileURLToPath(new URL('./target/test-results/lcov-report', import.meta.url)),
      },
    },
  }),
);
