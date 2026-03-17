import BasePage from './BasePage.js';
import { platformSelect } from '../helpers/selectors.js';

/**
 * NavigationPage — Handles bottom tab navigation
 *
 * Wikipedia app has a bottom navigation bar with tabs:
 * - Explore (feed)
 * - Saved (reading lists)
 * - Search
 * - Edits (contributions)
 * - More (settings/profile)
 */
class NavigationPage extends BasePage {
    // ===================
    // Tab Selectors
    // ===================

    /** Explore tab (home feed) */
    private get exploreTab() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().resourceId("org.wikipedia.alpha:id/nav_tab_explore")',
                ios: '~Explore',
            })
        );
    }

    /** Saved tab (reading lists) */
    private get savedTab() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().resourceId("org.wikipedia.alpha:id/nav_tab_reading_lists")',
                ios: '~Saved',
            })
        );
    }

    /** Search tab */
    private get searchTab() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().resourceId("org.wikipedia.alpha:id/nav_tab_search")',
                ios: '~Search',
            })
        );
    }

    /** Edits / contributions tab */
    private get editsTab() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().resourceId("org.wikipedia.alpha:id/nav_tab_edits")',
                ios: '~Edits',
            })
        );
    }

    /** More tab (settings, profile, etc.) */
    private get moreTab() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().resourceId("org.wikipedia.alpha:id/nav_tab_more")',
                ios: '~More',
            })
        );
    }

    /** Bottom navigation bar container */
    private get navBar() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().resourceId("org.wikipedia.alpha:id/main_nav_tab_layout")',
                ios: '-ios class chain:**/XCUIElementTypeTabBar',
            })
        );
    }

    // ===================
    // Tab Navigation Actions
    // ===================

    /**
     * Navigate to the Explore (home) tab.
     */
    async goToExplore(): Promise<void> {
        const tab = await this.exploreTab;
        await tab.waitForDisplayed({ timeout: 10000 });
        await tab.click();
        await this.waitForAnimation();
    }

    /**
     * Navigate to the Saved (reading lists) tab.
     * Retries dialog dismissal in a loop because the games dialog can appear
     * with a delay after the explore feed loads, blocking the nav bar.
     */
    async goToSaved(): Promise<void> {
        const maxAttempts = 5;
        for (let i = 0; i < maxAttempts; i++) {
            // Dismiss games close button if present
            try {
                const closeBtn = await $('android=new UiSelector().resourceId("org.wikipedia.alpha:id/closeButton")');
                if (await closeBtn.isDisplayed()) {
                    await closeBtn.click();
                    await driver.pause(500);
                }
            } catch { /* no dialog */ }
            // Dismiss "Sync reading lists" dialog if present
            try {
                const noThanks = await $('android=new UiSelector().text("No thanks")');
                if (await noThanks.isDisplayed()) {
                    await noThanks.click();
                    await driver.pause(500);
                }
            } catch { /* no sync dialog */ }
            try {
                const tab = await this.savedTab;
                await tab.waitForDisplayed({ timeout: 2500 });
                await tab.click();
                await this.waitForAnimation();
                return;
            } catch {
                // Tab not yet visible — retry
                await driver.pause(500);
            }
        }
        // Final attempt with longer timeout
        const tab = await this.savedTab;
        await tab.waitForDisplayed({ timeout: 5000 });
        await tab.click();
        await this.waitForAnimation();
    }

    /**
     * Navigate to the Search tab.
     */
    async goToSearch(): Promise<void> {
        const tab = await this.searchTab;
        await tab.waitForDisplayed({ timeout: 10000 });
        await tab.click();
        await this.waitForAnimation();
    }

    /**
     * Navigate to the Edits (contributions) tab.
     * Note: Edits opens a fullscreen activity without the nav bar.
     * Presses back after visiting to restore nav bar context.
     */
    async goToEdits(): Promise<void> {
        const tab = await this.editsTab;
        await tab.waitForDisplayed({ timeout: 10000 });
        await tab.click();
        await this.waitForAnimation(1500);
        // Edits opens a fullscreen activity — press back to restore nav bar
        await this.goBack();
        await this.waitForAnimation();
    }

    /**
     * Navigate to the More (settings) tab.
     */
    async goToMore(): Promise<void> {
        const tab = await this.moreTab;
        await tab.waitForDisplayed({ timeout: 10000 });
        await tab.click();
        await this.waitForAnimation();
    }

    // ===================
    // Validation
    // ===================

    /**
     * Check if the bottom navigation bar is visible.
     */
    async isNavBarDisplayed(): Promise<boolean> {
        try {
            const nav = await this.navBar;
            return await nav.isDisplayed();
        } catch {
            return false;
        }
    }

    /**
     * Check if a specific tab is selected/active.
     */
    async isTabSelected(tabName: 'explore' | 'saved' | 'search' | 'edits' | 'more'): Promise<boolean> {
        const tabMap = {
            explore: this.exploreTab,
            saved: this.savedTab,
            search: this.searchTab,
            edits: this.editsTab,
            more: this.moreTab,
        };

        try {
            const tab = await tabMap[tabName];
            const selected = await tab.getAttribute('selected');
            return selected === 'true';
        } catch {
            return false;
        }
    }

    /**
     * Verify all navigation tabs are present.
     */
    async areAllTabsPresent(): Promise<boolean> {
        try {
            const explore = await this.exploreTab;
            const saved = await this.savedTab;
            const search = await this.searchTab;
            const edits = await this.editsTab;
            const more = await this.moreTab;

            return (
                (await explore.isDisplayed()) &&
                (await saved.isDisplayed()) &&
                (await search.isDisplayed()) &&
                (await edits.isDisplayed()) &&
                (await more.isDisplayed())
            );
        } catch {
            return false;
        }
    }

    /**
     * Navigate through all tabs sequentially.
     * Useful for smoke testing navigation stability.
     */
    async cycleAllTabs(): Promise<void> {
        await this.goToExplore();
        await this.goToSaved();
        await this.goToSearch();
        await this.goToEdits(); // opens fullscreen then presses back
        await this.goToMore();  // opens drawer
        await this.goBack();    // close More drawer to restore nav bar
        await this.goToExplore(); // Return to home
    }
}

export default new NavigationPage();
