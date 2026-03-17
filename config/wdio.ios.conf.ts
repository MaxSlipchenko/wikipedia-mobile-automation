import { join } from 'path';
import { config as sharedConfig } from './wdio.shared.conf.js';
import type { Options } from '@wdio/types';

export const config: Options.Testrunner = {
    ...sharedConfig,

    // ============
    // Capabilities
    // ============
    capabilities: [
        {
            platformName: 'iOS',
            'appium:automationName': 'XCUITest',
            'appium:deviceName': 'iPhone 15',
            'appium:platformVersion': '26.1',
            'appium:app': join(process.cwd(), 'apps', 'wikipedia.app'),
            'appium:bundleId': 'org.wikimedia.wikipedia',
            'appium:noReset': false,
            'appium:fullReset': false,
            'appium:newCommandTimeout': 240,
            'appium:autoAcceptAlerts': true,
            'appium:showXcodeLog': false,
            'appium:wdaLaunchTimeout': 120000,
        },
    ],

    // ===================
    // Appium Service Setup
    // ===================
    services: [
        [
            'appium',
            {
                args: {
                    relaxedSecurity: true,
                    log: './logs/appium-ios.log',
                },
                command: 'appium',
            },
        ],
    ],

    port: 4723,
};
