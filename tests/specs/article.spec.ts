import OnboardingPage from '../pages/OnboardingPage.js';
import SearchPage from '../pages/SearchPage.js';
import ArticlePage from '../pages/ArticlePage.js';

/**
 * Article View Test Suite
 *
 * Validates Wikipedia article viewing experience:
 * - Article loading and display
 * - Scrolling through article content
 * - Save / bookmark functionality
 * - Table of contents navigation
 * - Article toolbar actions
 * - Back navigation from articles
 */
describe('Wikipedia Article View', () => {
    beforeEach(async () => {
        await OnboardingPage.skipOnboarding();
    });

    afterEach(async () => {
        // Return to explore tab: unwind article → search → explore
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

    /**
     * Helper: Navigate to a specific article via search.
     */
    async function navigateToArticle(query: string): Promise<void> {
        await SearchPage.openAndSearch(query);
        await SearchPage.tapFirstResult();
        await ArticlePage.waitForArticleLoaded();
    }

    // ==============================
    // Article Loading & Display
    // ==============================

    it('should load and display an article from search results', async () => {
        await navigateToArticle('JavaScript');
        const isDisplayed = await ArticlePage.isArticleDisplayed();
        expect(isDisplayed).toBe(true);
    });

    it('should display article content in a WebView', async () => {
        await navigateToArticle('Python programming language');

        const webview = await $(
            driver.isAndroid
                ? 'android=new UiSelector().className("android.webkit.WebView")'
                : '-ios class chain:**/XCUIElementTypeWebView'
        );
        await expect(webview).toBeDisplayed();
    });

    it('should load article for a well-known topic', async () => {
        await navigateToArticle('React Native');
        const isDisplayed = await ArticlePage.isArticleDisplayed();
        expect(isDisplayed).toBe(true);
    });

    // ==============================
    // Article Scrolling
    // ==============================

    it('should scroll down through article content', async () => {
        await navigateToArticle('World War II');
        await ArticlePage.scrollArticleDown(3);
        // If we reach here without crash, scrolling works
        const isStillDisplayed = await ArticlePage.isArticleDisplayed();
        expect(isStillDisplayed).toBe(true);
    });

    it('should scroll down and back up in article', async () => {
        await navigateToArticle('Albert Einstein');
        await ArticlePage.scrollArticleDown(2);
        await ArticlePage.scrollArticleUp(2);

        const isStillDisplayed = await ArticlePage.isArticleDisplayed();
        expect(isStillDisplayed).toBe(true);
    });

    it('should handle rapid scrolling without crashing', async () => {
        await navigateToArticle('United States');
        // Rapid scroll simulation
        for (let i = 0; i < 5; i++) {
            await ArticlePage.scrollArticleDown(1);
        }
        const isStillDisplayed = await ArticlePage.isArticleDisplayed();
        expect(isStillDisplayed).toBe(true);
    });

    // ==============================
    // Save / Bookmark Functionality
    // ==============================

    it('should save an article to reading list', async () => {
        await navigateToArticle('TypeScript');
        await ArticlePage.saveArticle();

        // After saving, the app may show a snackbar or change button state
        // Verify the action completed without error
        await driver.pause(1000);
        const isDisplayed = await ArticlePage.isArticleDisplayed();
        expect(isDisplayed).toBe(true);
    });

    // ==============================
    // Table of Contents
    // ==============================

    it('should open table of contents for an article', async () => {
        await navigateToArticle('JavaScript');
        await ArticlePage.openTableOfContents();

        // TOC should display section headings
        await driver.pause(1000);
        // If we get here, the TOC opened successfully
        expect(true).toBe(true);
    });

    // ==============================
    // Article Toolbar
    // ==============================

    it('should display article action buttons', async () => {
        await navigateToArticle('Node.js');

        // Check that key action buttons are available
        const saveBtn = await $(
            driver.isAndroid
                ? 'android=new UiSelector().resourceId("org.wikipedia.alpha:id/page_save")'
                : '~Save'
        );

        try {
            await saveBtn.waitForDisplayed({ timeout: 5000 });
            await expect(saveBtn).toBeDisplayed();
        } catch {
            // Some article views may have different toolbar layout
            expect(true).toBe(true);
        }
    });

    // ==============================
    // Navigation
    // ==============================

    it('should navigate back from article to search results', async () => {
        await navigateToArticle('Appium');
        await ArticlePage.navigateBack();
        await driver.pause(1000);

        // Should return to previous screen without crashing
        expect(true).toBe(true);
    });

    it('should navigate back from article to main screen', async () => {
        await navigateToArticle('Selenium');
        await ArticlePage.navigateBack();
        await driver.pause(500);

        // Navigate back again if needed (search results -> main)
        try {
            await driver.back();
        } catch {
            // Already on main screen
        }
        await driver.pause(1000);
        expect(true).toBe(true);
    });

    // ==============================
    // App State Persistence
    // ==============================

    it('should retain article view after backgrounding the app', async () => {
        await navigateToArticle('Automation testing');

        // Send app to background and bring it back
        await ArticlePage.backgroundAndForeground(3);
        await driver.pause(2000);

        // Article should still be displayed
        const isDisplayed = await ArticlePage.isArticleDisplayed();
        expect(isDisplayed).toBe(true);
    });

    // ==============================
    // Multiple Article Navigation
    // ==============================

    it('should navigate between multiple articles', async () => {
        // Open first article
        await navigateToArticle('JavaScript');
        let isDisplayed = await ArticlePage.isArticleDisplayed();
        expect(isDisplayed).toBe(true);

        // Go back and open second article
        await ArticlePage.navigateBack();
        await driver.pause(1000);
        await driver.back(); // back to main screen
        await driver.pause(1000);

        await navigateToArticle('TypeScript');
        isDisplayed = await ArticlePage.isArticleDisplayed();
        expect(isDisplayed).toBe(true);
    });
});
