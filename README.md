# Wikipedia Mobile Automation Framework

Cross-platform mobile test automation for the **Wikipedia** Android & iOS apps using **Appium + WebDriverIO + TypeScript**.

## Tech Stack

| Component | Technology |
|---|---|
| **Framework** | WebDriverIO v9 + Appium v2 |
| **Language** | TypeScript 5.x |
| **Test Runner** | Mocha |
| **Design Pattern** | Page Object Model (POM) |
| **Reporting** | Allure + Spec Reporter |
| **Android Driver** | UiAutomator2 |
| **iOS Driver** | XCUITest |
| **CI-Ready** | GitHub Actions compatible |

## Architecture

```
wikipedia-mobile-automation/
├── config/
│   ├── wdio.shared.conf.ts          # Shared configuration
│   ├── wdio.android.conf.ts         # Android capabilities
│   └── wdio.ios.conf.ts             # iOS capabilities
├── tests/
│   ├── helpers/
│   │   ├── selectors.ts             # Cross-platform selector utilities
│   │   ├── gestures.ts              # Mobile gestures (swipe, scroll, etc.)
│   │   └── waits.ts                 # Smart wait utilities
│   ├── pages/
│   │   ├── BasePage.ts              # Abstract base page
│   │   ├── OnboardingPage.ts        # Onboarding flow
│   │   ├── SearchPage.ts            # Search functionality
│   │   ├── ArticlePage.ts           # Article viewing
│   │   ├── NavigationPage.ts        # Bottom tab navigation
│   │   ├── SettingsPage.ts          # App settings
│   │   └── SavedPage.ts             # Saved articles / reading lists
│   └── specs/
│       ├── search.spec.ts           # 15 search tests
│       ├── article.spec.ts          # 11 article tests
│       ├── navigation.spec.ts       # 11 navigation tests
│       ├── onboarding.spec.ts       # 7 onboarding tests
│       ├── settings.spec.ts         # 11 settings tests
│       └── saved.spec.ts            # 8 saved articles tests
├── apps/                            # App binaries (.apk / .app)
├── package.json
├── tsconfig.json
└── .eslintrc.json
```

**Total: 63 automated tests across 6 test suites**

## Design Decisions

### Why Appium over Detox?
- **Framework-agnostic**: Works with native, React Native, Flutter, and hybrid apps
- **Cross-platform**: Same test API for Android and iOS
- **Industry standard**: Most widely adopted mobile automation tool
- **No app modification required**: Tests run against production builds

### Why WebDriverIO?
- **TypeScript-first**: Full type safety with excellent IDE support
- **Appium integration**: First-class `@wdio/appium-service` manages server lifecycle
- **Rich ecosystem**: Allure reporting, parallel execution, cloud testing support
- **Selector flexibility**: Supports all Appium locator strategies natively

### Locator Strategy Priority
1. **Accessibility ID** (`~id`) — Cross-platform, fast, stable (preferred)
2. **Resource ID / Platform ID** — When accessibility IDs aren't available
3. **Platform-native selectors** — UiAutomator2 (Android) / Predicate String (iOS)
4. **XPath** — Last resort only (slow, brittle)

## Prerequisites

### macOS Setup

```bash
# 1. Install Homebrew (if not installed)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# 2. Install Node.js (v18+)
brew install node

# 3. Install Java JDK (required for Android)
brew install --cask temurin

# 4. Set JAVA_HOME
echo 'export JAVA_HOME=$(/usr/libexec/java_home)' >> ~/.zshrc
source ~/.zshrc

# 5. Install Android Studio
brew install --cask android-studio
# Open Android Studio → SDK Manager → Install:
#   - Android SDK Platform 34
#   - Android SDK Build-Tools
#   - Android Emulator
#   - Android SDK Platform-Tools

# 6. Set ANDROID_HOME
echo 'export ANDROID_HOME=$HOME/Library/Android/sdk' >> ~/.zshrc
echo 'export PATH=$PATH:$ANDROID_HOME/emulator' >> ~/.zshrc
echo 'export PATH=$PATH:$ANDROID_HOME/platform-tools' >> ~/.zshrc
source ~/.zshrc

# 7. Create Android Virtual Device (AVD)
# Open Android Studio → Virtual Device Manager → Create Device:
#   - Pixel 7 with API 34 (Android 14)

# 8. Install Xcode (for iOS testing)
# Download from App Store, then:
xcode-select --install
sudo xcode-select -s /Applications/Xcode.app/Contents/Developer

# 9. Install Appium globally
npm install -g appium

# 10. Install Appium drivers
appium driver install uiautomator2
appium driver install xcuitest

# 11. Verify setup
appium driver list --installed
```

### Verify Environment

```bash
# Check all dependencies
npx appium-installer
# OR manually verify:
java -version          # Should show JDK 11+
node -v               # Should show v18+
adb devices           # Should show connected devices/emulators
appium --version      # Should show 2.x
```

## Installation

```bash
# Clone the repository
git clone https://github.com/MaxSlipchenko/wikipedia-mobile-automation.git
cd wikipedia-mobile-automation

# Install dependencies
npm install

# Download Wikipedia APK into apps/ directory
# See apps/README.md for download instructions
```

## Running Tests

### Start Android Emulator
```bash
# List available emulators
emulator -list-avds

# Start emulator
emulator -avd Pixel_7_API_34
```

### Start iOS Simulator
```bash
# List available simulators
xcrun simctl list devices

# Boot simulator
xcrun simctl boot "iPhone 15"
open -a Simulator
```

### Execute Tests

```bash
# Run all Android tests
npm run android

# Run all iOS tests
npm run ios

# Run specific test suite (Android)
npm run android:search
npm run android:article
npm run android:navigation
npm run android:onboarding
npm run android:settings
npm run android:saved

# Run specific test suite (iOS)
npm run ios:search
npm run ios:article
npm run ios:navigation
npm run ios:onboarding
npm run ios:settings
npm run ios:saved

# Run a single spec file directly
npx wdio run config/wdio.android.conf.ts --spec tests/specs/search.spec.ts
```

### Generate Reports

```bash
# Generate Allure report
npm run allure:generate

# Open report in browser
npm run allure:open
```

## Test Coverage Summary

| Suite | Tests | Coverage |
|---|---|---|
| **Search** | 15 | Query input, results display, result interaction, edge cases, special chars |
| **Article** | 11 | Loading, scrolling, saving, TOC, toolbar, navigation, state persistence |
| **Navigation** | 11 | Tab visibility, switching, rapid switching, rotation, backgrounding |
| **Onboarding** | 7 | Detection, skip, complete flow, step navigation, state persistence |
| **Settings** | 11 | Access, toggles, explore feed, about, privacy, navigation |
| **Saved** | 8 | Tab access, save flow, multiple saves, list management, state |
| **Total** | **63** | |

## Key Patterns Demonstrated

### Cross-Platform Selectors
```typescript
// Preferred: Accessibility ID (works on both platforms)
const element = await $('~Search Wikipedia');

// Platform-specific when needed
const selector = platformSelect({
    android: 'android=new UiSelector().resourceId("org.wikipedia:id/search_container")',
    ios: '-ios class chain:**/XCUIElementTypeSearchField',
});
```

### Mobile Gestures (W3C Actions API)
```typescript
// Swipe, scroll, long press, double tap
await swipeUp(0.5);           // Scroll down
await swipeLeft();             // Navigate forward
await longPress(element);      // Context menu
await scrollDownToElement(sel); // Scroll until element found
```

### Page Object Model
```typescript
// Clean separation: spec files contain assertions, pages contain interactions
await SearchPage.openAndSearch('JavaScript');
const count = await SearchPage.getSearchResultCount();
expect(count).toBeGreaterThan(0);
```

## Configuration

### Modify Device Settings

Edit `config/wdio.android.conf.ts` or `config/wdio.ios.conf.ts`:

```typescript
// Android: Change emulator
'appium:deviceName': 'YOUR_DEVICE_NAME',
'appium:platformVersion': '14',

// iOS: Change simulator
'appium:deviceName': 'iPhone 16 Pro',
'appium:platformVersion': '18.0',
```

### Add Cloud Testing (BrowserStack / Sauce Labs)

Create a new config file extending the shared config:
```typescript
import { config as sharedConfig } from './wdio.shared.conf.js';

export const config = {
    ...sharedConfig,
    user: process.env.BROWSERSTACK_USER,
    key: process.env.BROWSERSTACK_KEY,
    // ... cloud-specific capabilities
};
```

## Troubleshooting

| Issue | Solution |
|---|---|
| `Appium server not started` | Run `appium` in a separate terminal or ensure `@wdio/appium-service` is configured |
| `Device not found` | Check `adb devices` (Android) or `xcrun simctl list` (iOS) |
| `App not installed` | Verify `.apk`/`.app` path in config matches actual file location |
| `Element not found` | Use Appium Inspector to verify selectors: `npx appium --relaxed-security` |
| `Timeout errors` | Increase `waitforTimeout` in shared config or specific wait calls |
| `iOS build fails` | Ensure Xcode and command line tools are installed: `xcode-select --install` |

## Author

**Max Slipchenko**

## License

MIT
