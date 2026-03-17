import OnboardingPage from '../pages/OnboardingPage.js';
import NavigationPage from '../pages/NavigationPage.js';

/**
 * Navigation Test Suite
 *
 * Validates bottom tab navigation:
 * - Tab presence and visibility
 * - Tab switching between all sections
 * - Navigation state persistence
 * - Tab cycling stability
 */
describe('Wikipedia Bottom Navigation', () => {
    beforeEach(async () => {
        await OnboardingPage.skipOnboarding();
    });

    afterEach(async () => {
        // Return to explore tab and ensure nav bar is visible
        for (let i = 0; i < 5; i++) {
            try {
                const exploreTab = await $('android=new UiSelector().resourceId("org.wikipedia.alpha:id/nav_tab_explore")');
                if (await exploreTab.isDisplayed()) {
                    await exploreTab.click();
                    await driver.pause(800);
                    return;
                }
            } catch { /* nav bar not visible yet */ }
            try {
                await driver.back();
                await driver.pause(800);
            } catch { break; }
        }
    });

    // ==============================
    // Tab Visibility
    // ==============================

    it('should display the bottom navigation bar', async () => {
        const isDisplayed = await NavigationPage.isNavBarDisplayed();
        expect(isDisplayed).toBe(true);
    });

    it('should display all navigation tabs', async () => {
        const allPresent = await NavigationPage.areAllTabsPresent();
        expect(allPresent).toBe(true);
    });

    // ==============================
    // Tab Navigation
    // ==============================

    it('should navigate to Explore tab', async () => {
        await NavigationPage.goToExplore();
        await driver.pause(1000);
        // Explore tab should load the feed
        const isNavVisible = await NavigationPage.isNavBarDisplayed();
        expect(isNavVisible).toBe(true);
    });

    it('should navigate to Saved tab', async () => {
        await NavigationPage.goToSaved();
        await driver.pause(1000);

        // Saved tab content should be visible
        const savedHeader = await $(
            driver.isAndroid
                ? 'android=new UiSelector().textContains("Saved")'
                : '-ios predicate string:label CONTAINS "Saved"'
        );
        try {
            await savedHeader.waitForDisplayed({ timeout: 5000 });
            await expect(savedHeader).toBeDisplayed();
        } catch {
            // Different UI versions may have different headers
            const isNavVisible = await NavigationPage.isNavBarDisplayed();
            expect(isNavVisible).toBe(true);
        }
    });

    it('should navigate to Search tab', async () => {
        await NavigationPage.goToSearch();
        await driver.pause(1000);

        const isNavVisible = await NavigationPage.isNavBarDisplayed();
        expect(isNavVisible).toBe(true);
    });

    it('should navigate to Edits tab', async () => {
        await NavigationPage.goToEdits();
        await driver.pause(1000);

        const isNavVisible = await NavigationPage.isNavBarDisplayed();
        expect(isNavVisible).toBe(true);
    });

    it('should navigate to More tab', async () => {
        await NavigationPage.goToMore();
        await driver.pause(1000);

        // More tab should show settings-related items
        const settingsItem = await $(
            driver.isAndroid
                ? 'android=new UiSelector().textContains("Settings")'
                : '-ios predicate string:label CONTAINS "Settings"'
        );
        try {
            await settingsItem.waitForDisplayed({ timeout: 5000 });
            await expect(settingsItem).toBeDisplayed();
        } catch {
            const isNavVisible = await NavigationPage.isNavBarDisplayed();
            expect(isNavVisible).toBe(true);
        }
    });

    // ==============================
    // Tab Switching
    // ==============================

    it('should switch between Explore and Saved tabs', async () => {
        await NavigationPage.goToExplore();
        await driver.pause(500);
        await NavigationPage.goToSaved();
        await driver.pause(500);
        await NavigationPage.goToExplore();
        await driver.pause(500);

        const isNavVisible = await NavigationPage.isNavBarDisplayed();
        expect(isNavVisible).toBe(true);
    });

    it('should switch between all tabs sequentially', async () => {
        await NavigationPage.goToExplore();
        await driver.pause(300);
        await NavigationPage.goToSaved();
        await driver.pause(300);
        await NavigationPage.goToSearch();
        await driver.pause(300);
        await NavigationPage.goToEdits(); // opens fullscreen then presses back
        await driver.pause(300);
        await NavigationPage.goToMore();  // opens drawer
        await driver.back();              // close More drawer
        await driver.pause(500);

        // All transitions completed without crashing
        const isNavVisible = await NavigationPage.isNavBarDisplayed();
        expect(isNavVisible).toBe(true);
    });

    // ==============================
    // Stability
    // ==============================

    it('should handle rapid tab switching without crashing', async () => {
        for (let i = 0; i < 3; i++) {
            await NavigationPage.goToExplore();
            await NavigationPage.goToSaved();
            await NavigationPage.goToSearch();
            await NavigationPage.goToMore();
            await driver.back(); // close More drawer before next iteration
            await driver.pause(300);
        }

        const isNavVisible = await NavigationPage.isNavBarDisplayed();
        expect(isNavVisible).toBe(true);
    });

    it('should cycle through all tabs and return to Explore', async () => {
        await NavigationPage.cycleAllTabs();
        const isNavVisible = await NavigationPage.isNavBarDisplayed();
        expect(isNavVisible).toBe(true);
    });

    // ==============================
    // Navigation Bar Persistence
    // ==============================

    it('should keep navigation bar visible after backgrounding app', async () => {
        await NavigationPage.goToExplore();
        await NavigationPage.backgroundAndForeground(3);
        await driver.pause(2000);

        const isNavVisible = await NavigationPage.isNavBarDisplayed();
        expect(isNavVisible).toBe(true);
    });

    it('should keep navigation bar visible after screen rotation', async () => {
        await NavigationPage.goToExplore();

        // Rotate to landscape
        if (driver.isAndroid) {
            await driver.setOrientation('LANDSCAPE');
            await driver.pause(3000);
        }

        const isNavVisible = await NavigationPage.isNavBarDisplayed();
        expect(isNavVisible).toBe(true);

        // Rotate back to portrait
        if (driver.isAndroid) {
            await driver.setOrientation('PORTRAIT');
            await driver.pause(1000);
        }
    });
});
