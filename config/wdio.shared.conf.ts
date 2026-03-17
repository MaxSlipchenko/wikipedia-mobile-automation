import type { Options } from '@wdio/types';
import { join } from 'path';

export const config: Options.Testrunner = {
    runner: 'local',
    autoCompileOpts: {
        autoCompile: true,
        tsNodeOpts: {
            project: join(process.cwd(), 'tsconfig.json'),
            transpileOnly: true,
        },
    },
    specs: ['./tests/specs/**/*.spec.ts'],
    exclude: [],
    maxInstances: 1,
    logLevel: 'info',
    bail: 0,
    waitforTimeout: 15000,
    connectionRetryTimeout: 120000,
    connectionRetryCount: 3,
    framework: 'mocha',
    reporters: [
        'spec',
        [
            'allure',
            {
                outputDir: 'allure-results',
                disableWebdriverStepsReporting: true,
                disableWebdriverScreenshotsReporting: false,
            },
        ],
    ],
    mochaOpts: {
        ui: 'bdd',
        timeout: 120000,
    },

    /**
     * Hook: Take screenshot on test failure for debugging
     */
    afterTest: async function (
        test: Record<string, unknown>,
        _context: unknown,
        { error }: { error?: Error; result?: unknown; duration?: number; passed: boolean; retries: { limit: number; attempts: number } }
    ) {
        if (error) {
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const testTitle = (test.title as string || 'unknown').replace(/\s+/g, '_');
            await browser.saveScreenshot(
                `./allure-results/screenshot_${testTitle}_${timestamp}.png`
            );
        }
    },
};
