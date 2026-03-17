/**
 * Mobile gesture helpers
 *
 * Provides reusable gesture actions (swipe, scroll, tap, long press)
 * using Appium's W3C Actions API for cross-platform consistency.
 */

interface Coordinate {
    x: number;
    y: number;
}

/**
 * Swipe from one point to another on the screen.
 */
export async function swipe(
    from: Coordinate,
    to: Coordinate,
    duration: number = 800
): Promise<void> {
    await driver.performActions([
        {
            type: 'pointer',
            id: 'finger1',
            parameters: { pointerType: 'touch' },
            actions: [
                { type: 'pointerMove', duration: 0, x: from.x, y: from.y },
                { type: 'pointerDown', button: 0 },
                { type: 'pause', duration: 100 },
                { type: 'pointerMove', duration, origin: 'viewport', x: to.x, y: to.y },
                { type: 'pointerUp', button: 0 },
            ],
        },
    ]);
    await driver.releaseActions();
}

/**
 * Swipe up on the screen (scroll down through content).
 */
export async function swipeUp(percentage: number = 0.5): Promise<void> {
    const { width, height } = await driver.getWindowSize();
    const centerX = Math.round(width / 2);
    const startY = Math.round(height * 0.8);
    const endY = Math.round(height * (0.8 - percentage));

    await swipe({ x: centerX, y: startY }, { x: centerX, y: endY });
}

/**
 * Swipe down on the screen (scroll up through content).
 */
export async function swipeDown(percentage: number = 0.5): Promise<void> {
    const { width, height } = await driver.getWindowSize();
    const centerX = Math.round(width / 2);
    const startY = Math.round(height * 0.2);
    const endY = Math.round(height * (0.2 + percentage));

    await swipe({ x: centerX, y: startY }, { x: centerX, y: endY });
}

/**
 * Swipe left on the screen (navigate forward / next page).
 */
export async function swipeLeft(): Promise<void> {
    const { width, height } = await driver.getWindowSize();
    const centerY = Math.round(height / 2);
    const startX = Math.round(width * 0.8);
    const endX = Math.round(width * 0.2);

    await swipe({ x: startX, y: centerY }, { x: endX, y: centerY });
}

/**
 * Swipe right on the screen (navigate back / previous page).
 */
export async function swipeRight(): Promise<void> {
    const { width, height } = await driver.getWindowSize();
    const centerY = Math.round(height / 2);
    const startX = Math.round(width * 0.2);
    const endX = Math.round(width * 0.8);

    await swipe({ x: startX, y: centerY }, { x: endX, y: centerY });
}

/**
 * Long press on an element.
 */
export async function longPress(
    element: WebdriverIO.Element,
    duration: number = 2000
): Promise<void> {
    const location = await element.getLocation();
    const size = await element.getSize();
    const centerX = Math.round(location.x + size.width / 2);
    const centerY = Math.round(location.y + size.height / 2);

    await driver.performActions([
        {
            type: 'pointer',
            id: 'finger1',
            parameters: { pointerType: 'touch' },
            actions: [
                { type: 'pointerMove', duration: 0, x: centerX, y: centerY },
                { type: 'pointerDown', button: 0 },
                { type: 'pause', duration },
                { type: 'pointerUp', button: 0 },
            ],
        },
    ]);
    await driver.releaseActions();
}

/**
 * Double tap on an element.
 */
export async function doubleTap(element: WebdriverIO.Element): Promise<void> {
    const location = await element.getLocation();
    const size = await element.getSize();
    const centerX = Math.round(location.x + size.width / 2);
    const centerY = Math.round(location.y + size.height / 2);

    await driver.performActions([
        {
            type: 'pointer',
            id: 'finger1',
            parameters: { pointerType: 'touch' },
            actions: [
                { type: 'pointerMove', duration: 0, x: centerX, y: centerY },
                { type: 'pointerDown', button: 0 },
                { type: 'pointerUp', button: 0 },
                { type: 'pause', duration: 100 },
                { type: 'pointerDown', button: 0 },
                { type: 'pointerUp', button: 0 },
            ],
        },
    ]);
    await driver.releaseActions();
}

/**
 * Scroll down until an element is visible (with max attempts to avoid infinite loop).
 */
export async function scrollDownToElement(
    selector: string,
    maxScrolls: number = 5
): Promise<WebdriverIO.Element | null> {
    for (let i = 0; i < maxScrolls; i++) {
        const element = await $(selector);
        if (await element.isDisplayed()) {
            return element;
        }
        await swipeUp(0.3);
        await driver.pause(500);
    }
    return null;
}
