import BasePage from './BasePage.js';
import { platformSelect } from '../helpers/selectors.js';

/**
 * SettingsPage — Handles Wikipedia app settings
 *
 * Covers:
 * - Accessing settings from More tab
 * - Theme / reading preferences
 * - Language settings
 * - Data usage / download settings
 * - About / app version info
 */
class SettingsPage extends BasePage {
    // ===================
    // Element Selectors
    // ===================

    /** Settings menu item in More tab */
    private get settingsMenuItem() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().text("Settings")',
                ios: '-ios predicate string:label == "Settings"',
            })
        );
    }

    /** General settings header */
    private get generalHeader() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().text("General")',
                ios: '-ios predicate string:label == "General"',
            })
        );
    }

    /** Explore feed settings */
    private get exploreFeedOption() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().text("Explore feed")',
                ios: '-ios predicate string:label CONTAINS "Explore feed"',
            })
        );
    }

    /** Show images toggle */
    private get showImagesToggle() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().text("Show images")',
                ios: '-ios predicate string:label CONTAINS "Show images"',
            })
        );
    }

    /** Show link previews toggle */
    private get linkPreviewsOption() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().text("Show link previews")',
                ios: '-ios predicate string:label CONTAINS "Show link previews"',
            })
        );
    }

    /** Send usage reports toggle */
    private get sendUsageReportsToggle() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().text("Send usage reports")',
                ios: '-ios predicate string:label CONTAINS "Send usage reports"',
            })
        );
    }

    /** Send crash reports toggle */
    private get sendCrashReportsToggle() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().text("Send crash reports")',
                ios: '-ios predicate string:label CONTAINS "Send crash reports"',
            })
        );
    }

    /** About Wikipedia option */
    private get aboutWikipediaOption() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().text("About the Wikipedia app")',
                ios: '-ios predicate string:label CONTAINS "About"',
            })
        );
    }

    /** Privacy policy option */
    private get privacyPolicyOption() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().text("Privacy policy")',
                ios: '-ios predicate string:label CONTAINS "Privacy policy"',
            })
        );
    }

    /** App version text */
    private get appVersionText() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().resourceId("org.wikipedia.alpha:id/about_app_version")',
                ios: '-ios predicate string:label CONTAINS "Version"',
            })
        );
    }

    /** Back / navigate up from settings */
    private get backButton() {
        return $(
            platformSelect({
                android: 'android=new UiSelector().className("android.widget.ImageButton").description("Navigate up")',
                ios: '~Back',
            })
        );
    }

    // ===================
    // Page Actions
    // ===================

    /**
     * Open settings from the More tab.
     * If the More drawer is not open, opens it first.
     */
    async openSettings(): Promise<void> {
        // Try to find Settings text directly (More drawer may already be open)
        try {
            const item = await this.settingsMenuItem;
            if (await item.isDisplayed()) {
                await item.click();
                await this.waitForAnimation();
                return;
            }
        } catch { /* More drawer not open */ }
        // Open the More drawer first
        const moreTab = await $('android=new UiSelector().resourceId("org.wikipedia.alpha:id/nav_tab_more")');
        await moreTab.waitForDisplayed({ timeout: 10000 });
        await moreTab.click();
        await this.waitForAnimation();
        const item = await this.settingsMenuItem;
        await item.waitForDisplayed({ timeout: 10000 });
        await item.click();
        await this.waitForAnimation();
    }

    /**
     * Check if settings screen is displayed.
     */
    async isSettingsDisplayed(): Promise<boolean> {
        try {
            const header = await this.generalHeader;
            return await header.isDisplayed();
        } catch {
            return false;
        }
    }

    /**
     * Open Explore feed settings.
     */
    async openExploreFeedSettings(): Promise<void> {
        const option = await this.exploreFeedOption;
        await option.waitForDisplayed({ timeout: 5000 });
        await option.click();
        await this.waitForAnimation();
    }

    /**
     * Toggle "Show images" setting.
     */
    async toggleShowImages(): Promise<void> {
        const toggle = await this.showImagesToggle;
        await toggle.waitForDisplayed({ timeout: 5000 });
        await toggle.click();
        await this.waitForAnimation();
    }

    /**
     * Toggle "Show link previews" setting.
     */
    async toggleLinkPreviews(): Promise<void> {
        const option = await this.linkPreviewsOption;
        await option.waitForDisplayed({ timeout: 5000 });
        await option.click();
        await this.waitForAnimation();
    }

    /**
     * Toggle usage reports sending.
     */
    async toggleSendUsageReports(): Promise<void> {
        const toggle = await this.sendUsageReportsToggle;
        await toggle.waitForDisplayed({ timeout: 5000 });
        await toggle.click();
        await this.waitForAnimation();
    }

    /**
     * Toggle crash reports sending.
     */
    async toggleSendCrashReports(): Promise<void> {
        const toggle = await this.sendCrashReportsToggle;
        await toggle.waitForDisplayed({ timeout: 5000 });
        await toggle.click();
        await this.waitForAnimation();
    }

    /**
     * Open "About Wikipedia" screen.
     */
    async openAboutWikipedia(): Promise<void> {
        const option = await this.aboutWikipediaOption;
        await option.waitForDisplayed({ timeout: 5000 });
        await option.click();
        await this.waitForAnimation(1000);
    }

    /**
     * Get app version string.
     */
    async getAppVersion(): Promise<string> {
        await this.openAboutWikipedia();
        const version = await this.appVersionText;
        await version.waitForDisplayed({ timeout: 5000 });
        return version.getText();
    }

    /**
     * Open Privacy policy.
     */
    async openPrivacyPolicy(): Promise<void> {
        const option = await this.privacyPolicyOption;
        await option.waitForDisplayed({ timeout: 5000 });
        await option.click();
        await this.waitForAnimation(2000);
    }

    /**
     * Navigate back from settings.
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
            // Fallback
        }
        await this.goBack();
    }
}

export default new SettingsPage();
