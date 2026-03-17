/**
 * Cross-platform selector helper
 *
 * Provides a unified API for locating elements on both Android and iOS.
 * Prioritizes accessibility IDs (best practice), falls back to platform-specific
 * selectors when necessary.
 */

type SelectorStrategy = {
    android: string;
    ios: string;
};

/**
 * Returns the correct selector based on the current platform.
 */
export function platformSelect(selectors: SelectorStrategy): string {
    return driver.isAndroid ? selectors.android : selectors.ios;
}

/**
 * Creates an accessibility ID selector (cross-platform).
 * This is the PREFERRED locator strategy — fast, stable, cross-platform.
 */
export function byAccessibilityId(id: string): string {
    return `~${id}`;
}

/**
 * Creates a resource-id selector (Android) or name selector (iOS).
 */
export function byId(selectors: SelectorStrategy): string {
    return platformSelect(selectors);
}

/**
 * Creates a text-based selector using platform-native strategies.
 * More robust than XPath for text matching.
 */
export function byText(text: string): string {
    if (driver.isAndroid) {
        return `android=new UiSelector().text("${text}")`;
    }
    return `-ios predicate string:label == "${text}"`;
}

/**
 * Creates a partial-text selector.
 * Useful for elements where exact text may vary.
 */
export function byTextContains(text: string): string {
    if (driver.isAndroid) {
        return `android=new UiSelector().textContains("${text}")`;
    }
    return `-ios predicate string:label CONTAINS "${text}"`;
}

/**
 * Creates a class-based selector with text matching.
 */
export function byClassAndText(className: SelectorStrategy, text: string): string {
    if (driver.isAndroid) {
        return `android=new UiSelector().className("${className.android}").text("${text}")`;
    }
    return `-ios class chain:**/\`${className.ios}\`[\`label == "${text}"\`]`;
}

/**
 * Creates an XPath selector (LAST RESORT — slowest strategy).
 * Use only when accessibility ID, ID, and text selectors are not viable.
 */
export function byXPath(selectors: SelectorStrategy): string {
    return platformSelect(selectors);
}

/**
 * Creates a scrollable element selector for Android UiScrollable.
 */
export function androidScrollToText(text: string): string {
    return `android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().text("${text}"))`;
}

/**
 * Creates a scrollable element selector that matches partial text.
 */
export function androidScrollToTextContains(text: string): string {
    return `android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().textContains("${text}"))`;
}
