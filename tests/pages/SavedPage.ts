import BasePage from './BasePage.js';
import { platformSelect } from '../helpers/selectors.js';

/**
 * SavedPage — Handles Wikipedia saved articles / reading lists
 *
 * Covers:
 * - Viewing saved articles
 * - Managing reading lists
 * - Creating new reading lists
 * - Removing saved articles
 */
class SavedPage extends BasePage {
    // ===================
    // Element Selectors
    // ===================

    /** Reading lists header / title */
    private get savedTitle() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().text("Saved")',
                ios: '-ios predicate string:label == "Saved"',
            })
        );
    }

    /** Default reading list item */
    private get defaultReadingList() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().text("Default list")',
                ios: '-ios predicate string:label CONTAINS "Default list"',
            })
        );
    }

    /** "My lists" section or all reading lists */
    private get readingListItems() {
        return $$(
            platformSelect({
                android: 'android=new UiSelector().resourceId("org.wikipedia.alpha:id/item_title")',
                ios: '-ios class chain:**/XCUIElementTypeCell',
            })
        );
    }

    /** Empty state message when no articles are saved */
    private get emptyStateMessage() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().resourceId("org.wikipedia.alpha:id/empty_message")',
                ios: '-ios predicate string:label CONTAINS "No saved articles"',
            })
        );
    }

    /** Saved articles within a reading list */
    private get savedArticleItems() {
        return $$(
            platformSelect({
                android: 'android=new UiSelector().resourceId("org.wikipedia.alpha:id/page_list_item_title")',
                ios: '-ios class chain:**/XCUIElementTypeCell/XCUIElementTypeStaticText[1]',
            })
        );
    }

    /** Search saved articles button */
    private get searchSavedButton() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().resourceId("org.wikipedia.alpha:id/menu_search_lists")',
                ios: '~Search saved articles',
            })
        );
    }

    /** Overflow / more options button */
    private get overflowButton() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().description("More options")',
                ios: '~More',
            })
        );
    }

    /** "Create new list" option */
    private get createNewListOption() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().text("Create new list")',
                ios: '-ios predicate string:label CONTAINS "Create new list"',
            })
        );
    }

    /** Reading list name input field */
    private get listNameInput() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().resourceId("org.wikipedia.alpha:id/text_input")',
                ios: '-ios class chain:**/XCUIElementTypeTextField',
            })
        );
    }

    /** OK / Save button in create list dialog */
    private get saveListButton() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().text("OK")',
                ios: '-ios predicate string:label == "OK"',
            })
        );
    }

    // ===================
    // Page Actions
    // ===================

    /**
     * Check if the Saved page is displayed.
     */
    async isSavedPageDisplayed(): Promise<boolean> {
        try {
            const title = await this.savedTitle;
            return await title.isDisplayed();
        } catch {
            return false;
        }
    }

    /**
     * Check if the empty state (no saved articles) is shown.
     */
    async isEmptyStateDisplayed(): Promise<boolean> {
        try {
            const msg = await this.emptyStateMessage;
            return await msg.isDisplayed();
        } catch {
            return false;
        }
    }

    /**
     * Open the default reading list.
     */
    async openDefaultList(): Promise<void> {
        const list = await this.defaultReadingList;
        await list.waitForDisplayed({ timeout: 5000 });
        await list.click();
        await this.waitForAnimation();
    }

    /**
     * Get the count of reading lists.
     */
    async getReadingListCount(): Promise<number> {
        try {
            const lists = await this.readingListItems;
            return lists.length;
        } catch {
            return 0;
        }
    }

    /**
     * Get titles of all saved articles in current view.
     */
    async getSavedArticleTitles(): Promise<string[]> {
        const articles = await this.savedArticleItems;
        const titles: string[] = [];
        for (const article of articles) {
            const text = await article.getText();
            titles.push(text);
        }
        return titles;
    }

    /**
     * Get count of saved articles.
     */
    async getSavedArticleCount(): Promise<number> {
        try {
            const articles = await this.savedArticleItems;
            return articles.length;
        } catch {
            return 0;
        }
    }

    /**
     * Open search within saved articles.
     */
    async searchSavedArticles(): Promise<void> {
        const btn = await this.searchSavedButton;
        await btn.waitForDisplayed({ timeout: 5000 });
        await btn.click();
        await this.waitForAnimation();
    }

    /**
     * Tap on a saved article by its title text.
     */
    async openSavedArticle(title: string): Promise<void> {
        const selector = platformSelect({
            android: `android=new UiSelector().text("${title}")`,
            ios: `-ios predicate string:label == "${title}"`,
        });
        const element = await $(selector);
        await element.waitForDisplayed({ timeout: 10000 });
        await element.click();
        await this.waitForAnimation(1000);
    }

    /**
     * Create a new reading list with given name.
     */
    async createNewReadingList(name: string): Promise<void> {
        const overflow = await this.overflowButton;
        await overflow.waitForDisplayed({ timeout: 5000 });
        await overflow.click();
        await this.waitForAnimation();

        const createOption = await this.createNewListOption;
        await createOption.waitForDisplayed({ timeout: 5000 });
        await createOption.click();
        await this.waitForAnimation();

        const input = await this.listNameInput;
        await input.waitForDisplayed({ timeout: 5000 });
        await input.clearValue();
        await input.setValue(name);

        const saveBtn = await this.saveListButton;
        await saveBtn.click();
        await this.waitForAnimation();
    }

    /**
     * Open a reading list by its name.
     */
    async openReadingList(name: string): Promise<void> {
        const selector = platformSelect({
            android: `android=new UiSelector().text("${name}")`,
            ios: `-ios predicate string:label == "${name}"`,
        });
        const element = await $(selector);
        await element.waitForDisplayed({ timeout: 10000 });
        await element.click();
        await this.waitForAnimation();
    }
}

export default new SavedPage();
