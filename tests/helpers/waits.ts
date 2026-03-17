/**
 * Wait and assertion helpers
 *
 * Provides robust waiting utilities that handle mobile-specific timing issues
 * like animations, network calls, and element rendering delays.
 */

const DEFAULT_TIMEOUT = 15000;
const SHORT_TIMEOUT = 5000;

/**
 * Wait for an element to be displayed on screen.
 */
export async function waitForDisplayed(
    selector: string,
    timeout: number = DEFAULT_TIMEOUT,
    reverse: boolean = false
): Promise<WebdriverIO.Element> {
    const element = await $(selector);
    await element.waitForDisplayed({ timeout, reverse });
    return element;
}

/**
 * Wait for an element to exist in the DOM (may not be visible).
 */
export async function waitForExist(
    selector: string,
    timeout: number = DEFAULT_TIMEOUT
): Promise<WebdriverIO.Element> {
    const element = await $(selector);
    await element.waitForExist({ timeout });
    return element;
}

/**
 * Wait for an element to be clickable (displayed + enabled).
 */
export async function waitAndClick(
    selector: string,
    timeout: number = DEFAULT_TIMEOUT
): Promise<void> {
    const element = await $(selector);
    await element.waitForDisplayed({ timeout });
    await element.waitForEnabled({ timeout });
    await element.click();
}

/**
 * Wait for element and type text into it.
 */
export async function waitAndSetValue(
    selector: string,
    value: string,
    timeout: number = DEFAULT_TIMEOUT
): Promise<void> {
    const element = await $(selector);
    await element.waitForDisplayed({ timeout });
    await element.setValue(value);
}

/**
 * Wait for element and get its text content.
 */
export async function waitAndGetText(
    selector: string,
    timeout: number = DEFAULT_TIMEOUT
): Promise<string> {
    const element = await $(selector);
    await element.waitForDisplayed({ timeout });
    return element.getText();
}

/**
 * Check if an element is displayed (non-throwing).
 */
export async function isDisplayed(selector: string): Promise<boolean> {
    try {
        const element = await $(selector);
        return await element.isDisplayed();
    } catch {
        return false;
    }
}

/**
 * Wait for an element to disappear from screen.
 */
export async function waitForNotDisplayed(
    selector: string,
    timeout: number = SHORT_TIMEOUT
): Promise<void> {
    const element = await $(selector);
    await element.waitForDisplayed({ timeout, reverse: true });
}

/**
 * Pause execution (use sparingly — prefer explicit waits).
 */
export async function pause(ms: number = 1000): Promise<void> {
    await driver.pause(ms);
}

/**
 * Wait for the app to be in a ready state after navigation.
 */
export async function waitForAppReady(
    indicatorSelector: string,
    timeout: number = DEFAULT_TIMEOUT
): Promise<void> {
    await waitForDisplayed(indicatorSelector, timeout);
}
