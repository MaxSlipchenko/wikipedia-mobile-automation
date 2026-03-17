import BasePage from './BasePage.js';
import { platformSelect } from '../helpers/selectors.js';

/**
 * OnboardingPage — Handles the Wikipedia app onboarding flow
 *
 * The Wikipedia app shows a multi-step onboarding wizard on first launch:
 * 1. Welcome / language selection
 * 2. Explore feed customization
 * 3. Reading preferences
 * 4. Data & privacy info
 *
 * This page object handles both skipping and interacting with onboarding.
 */
class OnboardingPage extends BasePage {
    // ===================
    // Element Selectors
    // ===================

    /** Skip button to bypass onboarding entirely */
    private get skipButton() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().textContains("Skip")',
                ios: '-ios predicate string:label CONTAINS "Skip"',
            })
        );
    }

    /** "Continue" / "Next" button to advance to next onboarding step */
    private get continueButton() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().resourceId("org.wikipedia.alpha:id/fragment_onboarding_forward_button")',
                ios: '~Continue',
            })
        );
    }

    /** "Get started" button on the final onboarding screen */
    private get getStartedButton() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().textContains("Get started")',
                ios: '-ios predicate string:label CONTAINS "Get started"',
            })
        );
    }

    /** "Accept" button for data & privacy (if shown) */
    private get acceptButton() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().textContains("Accept")',
                ios: '-ios predicate string:label CONTAINS "Accept"',
            })
        );
    }

    /** Add/edit language button */
    private get addLanguageButton() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().textContains("Add or edit languages")',
                ios: '-ios predicate string:label CONTAINS "Add or edit languages"',
            })
        );
    }

    /** Title text of the current onboarding step */
    private get onboardingTitle() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().resourceId("org.wikipedia.alpha:id/primaryTextView")',
                ios: '-ios class chain:**/XCUIElementTypeStaticText[1]',
            })
        );
    }

    // ===================
    // Page Actions
    // ===================

    /**
     * Skip the entire onboarding flow.
     * This is the most common action — used in beforeEach hooks
     * to get the app to the main screen quickly.
     */
    async skipOnboarding(): Promise<void> {
        try {
            const skipBtn = await this.skipButton;
            if (await skipBtn.isDisplayed()) {
                await skipBtn.click();
                await this.waitForAnimation(1000);
            }
        } catch {
            // Onboarding may not appear (noReset: true or already completed)
            // This is expected behavior, not an error
        }
        // Dismiss games promotional dialog if present
        try {
            const closeBtn = await $('android=new UiSelector().resourceId("org.wikipedia.alpha:id/closeButton")');
            if (await closeBtn.isDisplayed()) {
                await closeBtn.click();
                await driver.pause(500);
            }
        } catch { /* no dialog */ }
        // Dismiss "Sync reading lists" dialog if present (appears after first save)
        try {
            const noThanks = await $('android=new UiSelector().text("No thanks")');
            if (await noThanks.isDisplayed()) {
                await noThanks.click();
                await driver.pause(500);
            }
        } catch { /* no sync dialog */ }
    }

    /**
     * Complete the full onboarding flow step by step.
     * Useful for testing the onboarding experience itself.
     */
    async completeOnboarding(): Promise<void> {
        // Step through each onboarding screen
        for (let step = 0; step < 4; step++) {
            try {
                const continueBtn = await this.continueButton;
                if (await continueBtn.isDisplayed()) {
                    await continueBtn.click();
                    await this.waitForAnimation(800);
                    continue;
                }
            } catch {
                // Continue button not found — try alternatives
            }

            try {
                const getStartedBtn = await this.getStartedButton;
                if (await getStartedBtn.isDisplayed()) {
                    await getStartedBtn.click();
                    await this.waitForAnimation(800);
                    return;
                }
            } catch {
                // Get started not found — try accept
            }

            try {
                const acceptBtn = await this.acceptButton;
                if (await acceptBtn.isDisplayed()) {
                    await acceptBtn.click();
                    await this.waitForAnimation(800);
                }
            } catch {
                // Accept not found — continue
            }
        }
    }

    /**
     * Check if onboarding is currently displayed.
     */
    async isOnboardingDisplayed(): Promise<boolean> {
        try {
            const skipBtn = await this.skipButton;
            return await skipBtn.isDisplayed();
        } catch {
            return false;
        }
    }

    /**
     * Get the title text of the current onboarding step.
     */
    async getOnboardingStepTitle(): Promise<string> {
        const title = await this.onboardingTitle;
        await title.waitForDisplayed({ timeout: 5000 });
        return title.getText();
    }

    /**
     * Tap Continue to move to next onboarding step.
     */
    async tapContinue(): Promise<void> {
        const btn = await this.continueButton;
        await btn.waitForDisplayed({ timeout: 5000 });
        await btn.click();
        await this.waitForAnimation();
    }

    /**
     * Check if "Add or edit languages" option is visible.
     */
    async isAddLanguageVisible(): Promise<boolean> {
        try {
            const btn = await this.addLanguageButton;
            return await btn.isDisplayed();
        } catch {
            return false;
        }
    }
}

export default new OnboardingPage();
