import { defineConfig, devices } from '@playwright/test';
import { nxE2EPreset } from '@nx/playwright/preset';
import { orderWebBaseUrl } from './src/utils/baseUrl';

export default defineConfig({
  ...nxE2EPreset(__filename, { testDir: './src' }),
  workers: 1,
  globalTeardown: './src/global-teardown.ts',
  use: {
    baseURL: orderWebBaseUrl,
    trace: 'on-first-retry',
    navigationTimeout: 15_000,
    actionTimeout: 10_000,
  },
  timeout: 30_000,
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        // cod.spec.ts drives CameraCapture's real getUserMedia viewfinder
        // (docs/prd-order-cod-payment.md FR-7/phase 14) against a fake
        // device instead of real camera hardware; --use-fake-ui-for-media-stream
        // auto-accepts the permission prompt so no dialog blocks the page.
        launchOptions: {
          args: [
            '--use-fake-ui-for-media-stream',
            '--use-fake-device-for-media-stream',
          ],
        },
      },
    },

    ...(process.env['FULL_BROWSER_MATRIX']
      ? [
          {
            name: 'firefox',
            use: { ...devices['Desktop Firefox'] },
          },
          {
            name: 'webkit',
            use: { ...devices['Desktop Safari'] },
          },
        ]
      : []),
  ],
});
