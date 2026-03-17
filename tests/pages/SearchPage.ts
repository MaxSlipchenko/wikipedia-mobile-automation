import BasePage from './BasePage.js';
import { platformSelect } from '../helpers/selectors.js';

/**
 * SearchPage — Handles Wikipedia search functionality
 *
 * Covers:
 * - Opening search from main screen
 * - Typing search queries
 * - Interacting with search results
 * - Clearing search
 * - Search suggestions / autocomplete
 */
class SearchPage extends BasePage {
    // ===================
    // Element Selectors
    // ===================

    /** Search bar / container on the main screen that opens the search view */
    private get searchContainer() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().resourceId("org.wikipedia.alpha:id/search_container")',
                ios: '~Search Wikipedia',
            })
        );
    }

    /** Text input field inside the search view */
    private get searchInput() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().resourceId("org.wikipedia.alpha:id/search_src_text")',
                ios: '-ios class chain:**/XCUIElementTypeSearchField',
            })
        );
    }

    /** Close / clear button in the search view */
    private get searchCloseButton() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().resourceId("org.wikipedia.alpha:id/search_close_btn")',
                ios: '~Clear text',
            })
        );
    }

    /** Back button from search view */
    private get searchBackButton() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().className("android.widget.ImageButton").description("Navigate up")',
                ios: '~Back',
            })
        );
    }

    /** List of search result items container */
    private get searchResultsList() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().resourceId("org.wikipedia.alpha:id/fragment_search_results")',
                ios: '-ios class chain:**/XCUIElementTypeTable',
            })
        );
    }

    /**
     * Individual search result items (clickable row containers).
     * The new Wikipedia alpha uses Jetpack Compose for search results —
     * items have no resource-id, so we use XPath to find clickable Views
     * within the results container.
     */
    private get searchResultItems() {
        return $$(
            platformSelect({
                android: "//android.widget.FrameLayout[@resource-id='org.wikipedia.alpha:id/fragment_search_results']//android.view.View[@clickable='true']",
                ios: '-ios class chain:**/XCUIElementTypeCell',
            })
        );
    }

    /** Title TextViews inside search result rows (first TextView per row) */
    private get searchResultTitles() {
        return $$(
            platformSelect({
                android: "//android.widget.FrameLayout[@resource-id='org.wikipedia.alpha:id/fragment_search_results']//android.view.View[@clickable='true']/android.widget.TextView[1]",
                ios: '-ios class chain:**/XCUIElementTypeCell/XCUIElementTypeStaticText[1]',
            })
        );
    }

    /** "No results" message when search yields nothing */
    private get noResultsMessage() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().resourceId("org.wikipedia.alpha:id/search_empty_message")',
                ios: '-ios predicate string:label CONTAINS "No results found"',
            })
        );
    }

    /** Search result description text */
    private get searchResultDescriptions() {
        return $$(
            platformSelect({
                android: "//android.widget.FrameLayout[@resource-id='org.wikipedia.alpha:id/fragment_search_results']//android.view.View[@clickable='true']/android.widget.TextView[2]",
                ios: '-ios class chain:**/XCUIElementTypeCell/XCUIElementTypeStaticText[2]',
            })
        );
    }

    // ===================
    // Page Actions
    // ===================

    /**
     * Open the search view from the main screen.
     */
    async openSearch(): Promise<void> {
        // If we're already on the search screen, just ensure input is focused
        try {
            const input = await this.searchInput;
            if (await input.isDisplayed()) {
                await input.click();
                return;
            }
        } catch { /* not on search screen yet */ }

        // Dismiss any blocking dialogs before trying to tap the search container
        try {
            const noThanks = await $('android=new UiSelector().text("No thanks")');
            if (await noThanks.isDisplayed()) {
                await noThanks.click();
                await driver.pause(500);
            }
        } catch { /* no sync dialog */ }
        try {
            const closeBtn = await $('android=new UiSelector().resourceId("org.wikipedia.alpha:id/closeButton")');
            if (await closeBtn.isDisplayed()) {
                await closeBtn.click();
                await driver.pause(500);
            }
        } catch { /* no games dialog */ }

        const container = await this.searchContainer;
        await container.waitForDisplayed({ timeout: 10000 });
        await container.click();
        // Wait for search input to be ready
        const input = await this.searchInput;
        await input.waitForDisplayed({ timeout: 10000 });
    }

    /**
     * Type a search query and wait for results.
     */
    async searchFor(query: string): Promise<void> {
        const input = await this.searchInput;
        await input.waitForDisplayed({ timeout: 5000 });
        await input.setValue(query);
        // Wait for results to load, then dismiss keyboard so result rows are fully tappable
        await driver.pause(2000);
        try { await driver.hideKeyboard(); } catch { /* keyboard may already be hidden */ }
    }

    /**
     * Open search and type a query (convenience method).
     */
    async openAndSearch(query: string): Promise<void> {
        await this.openSearch();
        await this.searchFor(query);
    }

    /**
     * Get the number of search results displayed.
     */
    async getSearchResultCount(): Promise<number> {
        try {
            const results = await this.searchResultItems;
            return results.length;
        } catch {
            return 0;
        }
    }

    /**
     * Get all search result titles as an array of strings.
     */
    async getSearchResultTitles(): Promise<string[]> {
        const results = await this.searchResultTitles;
        const titles: string[] = [];
        for (const result of results) {
            const text = await result.getText();
            titles.push(text);
        }
        return titles;
    }

    /**
     * Tap on a search result by its index (0-based).
     */
    async tapSearchResultByIndex(index: number): Promise<void> {
        const results = await this.searchResultItems;
        if (index >= results.length) {
            throw new Error(
                `Search result index ${index} out of bounds (${results.length} results)`
            );
        }
        await results[index].click();
        await this.waitForAnimation(2000);
        // Dismiss any promotional dialogs (e.g. "Introducing Wikipedia games")
        // that appear after navigating to an article
        try {
            const closeBtn = await $('android=new UiSelector().resourceId("org.wikipedia.alpha:id/closeButton")');
            if (await closeBtn.isDisplayed()) {
                await closeBtn.click();
                await driver.pause(500);
            }
        } catch { /* no dialog */ }
    }

    /**
     * Tap on the first search result.
     */
    async tapFirstResult(): Promise<void> {
        await this.tapSearchResultByIndex(0);
    }

    /**
     * Tap on a search result that contains the given text.
     */
    async tapSearchResultByText(text: string): Promise<void> {
        const selector = platformSelect({
            android: `android=new UiSelector().textContains("${text}")`,
            ios: `-ios predicate string:label CONTAINS "${text}"`,
        });
        const element = await $(selector);
        await element.waitForDisplayed({ timeout: 10000 });
        await element.click();
        await this.waitForAnimation(1000);
    }

    /**
     * Clear the current search query.
     */
    async clearSearch(): Promise<void> {
        try {
            const closeBtn = await this.searchCloseButton;
            if (await closeBtn.isDisplayed()) {
                await closeBtn.click();
                await this.waitForAnimation();
            }
        } catch {
            // Close button may not be visible if input is empty
            const input = await this.searchInput;
            await input.clearValue();
        }
    }

    /**
     * Navigate back from search to the main screen.
     */
    async closeSearch(): Promise<void> {
        const backBtn = await this.searchBackButton;
        if (await backBtn.isDisplayed()) {
            await backBtn.click();
        } else {
            await this.goBack();
        }
        await this.waitForAnimation();
    }

    /**
     * Check if search results are displayed.
     */
    async areResultsDisplayed(): Promise<boolean> {
        try {
            const list = await this.searchResultsList;
            return await list.isDisplayed();
        } catch {
            return false;
        }
    }

    /**
     * Check if "no results" message is displayed.
     */
    async isNoResultsDisplayed(): Promise<boolean> {
        try {
            const msg = await this.noResultsMessage;
            return await msg.isDisplayed();
        } catch {
            return false;
        }
    }

    /**
     * Get the search input placeholder or hint text.
     */
    async getSearchInputText(): Promise<string> {
        const input = await this.searchInput;
        return input.getText();
    }

    /**
     * Verify search is functional by performing a quick search and checking results.
     */
    async verifySearchWorks(query: string = 'JavaScript'): Promise<boolean> {
        await this.openSearch();
        await this.searchFor(query);
        const count = await this.getSearchResultCount();
        await this.closeSearch();
        return count > 0;
    }
}

export default new SearchPage();
