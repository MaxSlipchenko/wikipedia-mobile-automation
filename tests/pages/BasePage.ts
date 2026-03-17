/**
 * BasePage — Abstract base class for all Page Objects
 *
 * Contains shared utilities used across all pages:
 * - Element interaction wrappers with built-in waits
 * - Navigation helpers
 * - Screenshot capture
 * - Platform detection
 */

export default class BasePage {
    // ==================
    // Platform Detection
    // ==================

    get isAndroid(): boolean {
        return driver.isAndroid;
    }

    get isIOS(): boolean {
        return driver.isIOS;
    }

    // ==========================
    // Element Interaction Helpers
    // ==========================

    /**
     * Wait for element to be displayed and return it.
     */
    protected async waitForElement(
        selector: string,
        timeout: number = 15000
    ): Promise<WebdriverIO.Element> {
        const element = await $(selector);
        await element.waitForDisplayed({ timeout });
        return element;
    }

    /**
     * Click an element after waiting for it to be interactive.
     */
    protected async tap(selector: string, timeout: number = 15000): Promise<void> {
        const element = await this.waitForElement(selector, timeout);
        await element.click();
    }

    /**
     * Type text into an input field.
     */
    protected async typeText(
        selector: string,
        text: string,
        timeout: number = 15000
    ): Promise<void> {
        const element = await this.waitForElement(selector, timeout);
        await element.clearValue();
        await element.setValue(text);
    }

    /**
     * Get text from an element.
     */
    protected async getText(selector: string, timeout: number = 15000): Promise<string> {
        const element = await this.waitForElement(selector, timeout);
        return element.getText();
    }

    /**
     * Check if an element is currently displayed.
     */
    protected async isElementDisplayed(selector: string): Promise<boolean> {
        try {
            const element = await $(selector);
            return await element.isDisplayed();
        } catch {
            return false;
        }
    }

    /**
     * Wait for element to disappear.
     */
    protected async waitForElementNotDisplayed(
        selector: string,
        timeout: number = 10000
    ): Promise<void> {
        const element = await $(selector);
        await element.waitForDisplayed({ timeout, reverse: true });
    }

    // ==========================
    // Navigation Helpers
    // ==========================

    /**
     * Navigate back using device back button/gesture.
     */
    async goBack(): Promise<void> {
        await driver.back();
    }

    /**
     * Send app to background and bring it back.
     * Useful for testing app state persistence.
     */
    async backgroundAndForeground(seconds: number = 3): Promise<void> {
        await driver.background(seconds);
    }

    /**
     * Get the current activity (Android) or bundle ID check.
     */
    async getCurrentContext(): Promise<string> {
        return driver.getContext() as unknown as string;
    }

    // ==========================
    // Debug Helpers
    // ==========================

    /**
     * Take a screenshot with a descriptive name.
     */
    async takeScreenshot(name: string): Promise<void> {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        await driver.saveScreenshot(`./allure-results/${name}_${timestamp}.png`);
    }

    /**
     * Get the page source (XML) for debugging element locators.
     */
    async getPageSourceForDebug(): Promise<string> {
        return driver.getPageSource();
    }

    /**
     * Short pause for animations to complete.
     */
    protected async waitForAnimation(ms: number = 500): Promise<void> {
        await driver.pause(ms);
    }
}
