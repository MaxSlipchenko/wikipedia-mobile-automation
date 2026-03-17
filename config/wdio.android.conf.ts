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
            platformName: 'Android',
            'appium:automationName': 'UiAutomator2',
            'appium:deviceName': 'Pixel5_API_35_x86_64',
            'appium:platformVersion': '15',
            'appium:app': join(process.cwd(), 'apps', 'wikipedia.apk'),
            'appium:appPackage': 'org.wikipedia.alpha',
            'appium:appActivity': 'org.wikipedia.main.MainActivity',
            'appium:noReset': false,
            'appium:fullReset': false,
            'appium:newCommandTimeout': 240,
            'appium:autoGrantPermissions': true,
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
                    log: './logs/appium-android.log',
                },
                command: 'appium',
            },
        ],
    ],

    port: 4723,
};
