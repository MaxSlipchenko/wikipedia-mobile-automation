import BasePage from './BasePage.js';
import { platformSelect } from '../helpers/selectors.js';
import { swipeUp, swipeDown } from '../helpers/gestures.js';

/**
 * ArticlePage — Handles Wikipedia article view interactions
 *
 * Covers:
 * - Reading article content
 * - Table of contents navigation
 * - Saving/bookmarking articles
 * - Sharing articles
 * - In-article links
 * - Scroll behavior within articles
 */
class ArticlePage extends BasePage {
    // ===================
    // Element Selectors
    // ===================

    /** Article title / header */
    private get articleTitle() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().resourceId("org.wikipedia.alpha:id/page_header_view")',
                ios: '-ios class chain:**/XCUIElementTypeStaticText[1]',
            })
        );
    }

    /** WebView containing the article body */
    private get articleWebView() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().className("android.webkit.WebView")',
                ios: '-ios class chain:**/XCUIElementTypeWebView',
            })
        );
    }

    /** Save / bookmark button */
    private get saveButton() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().resourceId("org.wikipedia.alpha:id/page_save")',
                ios: '~Save',
            })
        );
    }

    /** Share button */
    private get shareButton() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().resourceId("org.wikipedia.alpha:id/page_share")',
                ios: '~Share',
            })
        );
    }

    /** Table of contents button */
    private get tocButton() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().resourceId("org.wikipedia.alpha:id/page_contents")',
                ios: '~Table of contents',
            })
        );
    }

    /** Language switch button */
    private get languageButton() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().resourceId("org.wikipedia.alpha:id/page_language")',
                ios: '~Language',
            })
        );
    }

    /** Find in article button */
    private get findInArticleButton() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().resourceId("org.wikipedia.alpha:id/page_find_in_article")',
                ios: '~Find in article',
            })
        );
    }

    /** Theme/appearance button */
    private get themeButton() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().resourceId("org.wikipedia.alpha:id/page_theme")',
                ios: '~Theme',
            })
        );
    }

    /** Back button / navigate up from article */
    private get backButton() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().className("android.widget.ImageButton").description("Navigate up")',
                ios: '~Back',
            })
        );
    }

    /** More options / overflow menu */
    private get moreOptionsButton() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().description("More options")',
                ios: '~More',
            })
        );
    }

    /** Table of contents items list */
    private get tocItems() {
        return $$(
            platformSelect({
                android: 'android=new UiSelector().resourceId("org.wikipedia.alpha:id/page_toc_item_text")',
                ios: '-ios class chain:**/XCUIElementTypeStaticText',
            })
        );
    }

    // ===================
    // Page Actions
    // ===================

    /**
     * Wait for the article to fully load.
     */
    async waitForArticleLoaded(): Promise<void> {
        // Dismiss promotional dialogs (e.g. "Introducing Wikipedia games") that
        // can appear on top of the article and prevent WebView from being detected
        try {
            const closeBtn = await $('android=new UiSelector().resourceId("org.wikipedia.alpha:id/closeButton")');
            if (await closeBtn.isDisplayed()) {
                await closeBtn.click();
                await driver.pause(500);
            }
        } catch { /* no dialog */ }
        const webview = await this.articleWebView;
        await webview.waitForDisplayed({ timeout: 20000 });
        // Extra wait for content rendering
        await this.waitForAnimation(1500);
    }

    /**
     * Check if the article view is currently displayed.
     */
    async isArticleDisplayed(): Promise<boolean> {
        try {
            const webview = await this.articleWebView;
            return await webview.isDisplayed();
        } catch {
            return false;
        }
    }

    /**
     * Get the article title text.
     */
    async getArticleTitle(): Promise<string> {
        try {
            const title = await this.articleTitle;
            await title.waitForDisplayed({ timeout: 10000 });
            return title.getText();
        } catch {
            return '';
        }
    }

    /**
     * Save the current article to reading list.
     * On first save, the app silently saves and may show a "Sync reading lists" dialog.
     * If the article is already saved, a management bottom sheet appears.
     * Both cases are handled here.
     */
    async saveArticle(): Promise<void> {
        const btn = await this.saveButton;
        await btn.waitForDisplayed({ timeout: 5000 });
        await btn.click();
        await driver.pause(1500);
        // Dismiss "Sync reading lists" dialog if it appeared (first-time save prompt)
        try {
            const noThanks = await $('android=new UiSelector().text("No thanks")');
            if (await noThanks.isDisplayed()) {
                await noThanks.click();
                await driver.pause(500);
            }
        } catch { /* no sync dialog */ }
        // Wait up to 2s to see if a reading list management sheet appeared (article already saved)
        try {
            const removeOpt = await $('android=new UiSelector().text("Remove from Saved")');
            await removeOpt.waitForExist({ timeout: 2000 });
            // Sheet appeared — dismiss it
            await this.goBack();
            await this.waitForAnimation(800);
        } catch {
            // No sheet — article was saved silently
            await this.waitForAnimation(500);
        }
    }

    /**
     * Share the current article.
     */
    async shareArticle(): Promise<void> {
        const btn = await this.shareButton;
        await btn.waitForDisplayed({ timeout: 5000 });
        await btn.click();
        await this.waitForAnimation();
    }

    /**
     * Open the table of contents sidebar.
     */
    async openTableOfContents(): Promise<void> {
        // Tap article body to reveal auto-hidden toolbar, then find TOC button
        try {
            const webview = await this.articleWebView;
            if (await webview.isDisplayed()) {
                await webview.click();
                await driver.pause(500);
            }
        } catch { /* webview tap optional */ }
        const btn = await this.tocButton;
        await btn.waitForDisplayed({ timeout: 8000 });
        await btn.click();
        await this.waitForAnimation(1000);
    }

    /**
     * Get all table of contents section titles.
     */
    async getTocSectionTitles(): Promise<string[]> {
        await this.openTableOfContents();
        const items = await this.tocItems;
        const titles: string[] = [];
        for (const item of items) {
            try {
                const text = await item.getText();
                if (text) titles.push(text);
            } catch {
                continue;
            }
        }
        return titles;
    }

    /**
     * Navigate to a specific section via table of contents.
     */
    async navigateToSection(sectionTitle: string): Promise<void> {
        await this.openTableOfContents();
        const selector = platformSelect({
            android: `android=new UiSelector().textContains("${sectionTitle}")`,
            ios: `-ios predicate string:label CONTAINS "${sectionTitle}"`,
        });
        const sectionElement = await $(selector);
        await sectionElement.waitForDisplayed({ timeout: 5000 });
        await sectionElement.click();
        await this.waitForAnimation(1000);
    }

    /**
     * Switch article language.
     */
    async openLanguagePicker(): Promise<void> {
        const btn = await this.languageButton;
        await btn.waitForDisplayed({ timeout: 5000 });
        await btn.click();
        await this.waitForAnimation();
    }

    /**
     * Open "Find in article" search.
     */
    async openFindInArticle(): Promise<void> {
        const btn = await this.findInArticleButton;
        await btn.waitForDisplayed({ timeout: 5000 });
        await btn.click();
        await this.waitForAnimation();
    }

    /**
     * Scroll down through the article content.
     */
    async scrollArticleDown(times: number = 1): Promise<void> {
        for (let i = 0; i < times; i++) {
            await swipeUp(0.4);
            await driver.pause(500);
        }
    }

    /**
     * Scroll up through the article content.
     */
    async scrollArticleUp(times: number = 1): Promise<void> {
        for (let i = 0; i < times; i++) {
            await swipeDown(0.4);
            await driver.pause(500);
        }
    }

    /**
     * Navigate back from article to previous screen.
     */
    async navigateBack(): Promise<void> {
        try {
            const btn = await this.backButton;
            if (await btn.isDisplayed()) {
                await btn.click();
                await this.waitForAnimation();
                return;
            }
        } catch {
            // Fallback to device back button
        }
        await this.goBack();
        await this.waitForAnimation();
    }

    /**
     * Open more options menu in article.
     */
    async openMoreOptions(): Promise<void> {
        const btn = await this.moreOptionsButton;
        await btn.waitForDisplayed({ timeout: 5000 });
        await btn.click();
        await this.waitForAnimation();
    }

    /**
     * Check if the save button shows "saved" state.
     */
    async isSaved(): Promise<boolean> {
        try {
            const btn = await this.saveButton;
            const desc = await btn.getAttribute('content-desc');
            return desc?.includes('Saved') || desc?.includes('saved') || false;
        } catch {
            return false;
        }
    }
}

export default new ArticlePage();
