# Gradient Vault on Google Play

## Main store listing

| Field | Value |
| --- | --- |
| Default language | English (United States), en-US |
| App or game | App |
| Category | Art & Design |
| Pricing | Free |
| Package | `io.github.gradientvault` |
| Website | https://gradientvault.github.io/ |
| Privacy policy | https://gradientvault.github.io/privacy/ |
| Support email | Enter the monitored developer email you want to display on Google Play |

**App name**

Gradient Vault

**Short description**

Create CSS gradients, extract colors from photos, and check contrast.

**Full description**

Create and save CSS gradients for websites, interfaces, and artwork. Gradient Vault combines a gradient editor, photo color extraction, and a contrast checker in one Android app.

Explore 306 starting gradients or build your own. Switch between linear and radial blends, adjust the angle, reverse the order, and choose up to eight colors. Copy the CSS declaration and paste it into your project.

Pick a photo from your gallery or take one with the camera. Gradient Vault finds dominant colors and turns them into a blend. Photos are processed on your device.

Check the contrast between a text color and a solid background. See the contrast ratio alongside the AA and AAA thresholds for normal and large text.

Save gradients on your device and copy them again from the Saved tab. The tools work offline and do not require an account.

**First release notes**

Create linear and radial gradients, extract colors from photos, and check text contrast. Copy CSS and save your favorite gradients on your device.

## Graphics to upload

1. App icon: [play-icon.png](store-art/play-icon.png), 512 × 512 PNG.
2. Feature graphic: [play-feature-graphic.png](store-art/play-feature-graphic.png), 1024 × 500 PNG.
3. Phone screenshots, in this suggested order:
   - Generate with a bright gradient visible and color controls below it.
   - Photo showing a gradient extracted from a demo photo you have permission to publish.
   - Contrast with the ratio and sample text visible.
   - Saved showing at least two example gradients.

Capture the actual app. Use at least two screenshots. Google Play accepts phone images above 320 px per side with a long-to-short ratio no greater than 2.3. Four 1080 × 1920 images are recommended for placement eligibility where applicable. A 720 × 1600 capture from the test phone meets the basic size and ratio requirements. Use JPEG or opaque RGB PNG. Keep notification clutter and personal data out of the captures.

## App content declarations

These answers apply to the Android release with AdMob. Review the final bundled SDK and configuration before saving the declarations.

| Section | Draft answer |
| --- | --- |
| App access | All functions available without a login. Camera access is optional. |
| Ads | Yes. A banner appears on the Generate screen. |
| Advertising ID | Google Mobile Ads uses the Android advertising ID where available. Check the final merged manifest before submitting. |
| Data safety | Review collection and sharing for Google Mobile Ads. Google lists IP addresses, app interactions, diagnostic data, and device or account identifiers. Photos and gradient files are processed locally. See the official SDK disclosure below. |
| Account deletion | No account creation. |
| Photo and video permissions | Uses the Android system picker for user-selected images. The Expo build configuration blocks broad media/storage permissions. Camera access is requested only after the user taps Take photo. |
| Content rating | Complete the IARC questionnaire for the ad-supported release. The app has no chat, public user content, purchases, gambling, or violence. |
| Target audience | Select the actual intended age groups in Play Console. The listing describes a design utility and does not target children. |
| App category declarations | No financial, health or government services. |

## AdMob setup

The EAS `production` profile in `eas.json` sets `ADMOB_ANDROID_APP_ID` and `ADMOB_ANDROID_BANNER_ID` for Gradient Vault (`io.github.gradientvault`). If you replace the banner unit later, update the value in that profile.

Development builds use Google test inventory. When both IDs are missing, release builds also use Google's sample app and test inventory. Create and publish the applicable consent messages in AdMob Privacy & messaging. Verify the ad and the privacy choices on a device before sending a production release. [Google Mobile Ads Data safety disclosure](https://developers.google.com/admob/android/privacy/play-data-disclosure)

For a local Android build, run `npx expo prebuild --platform android --no-install` before rebuilding if `android/` already exists. The config plugin adds the native AdMob app ID. An APK or AAB built before this update cannot load the ad module.

## Release and testing

1. Deploy the website and confirm the privacy policy URL loads publicly. In the app it is linked from Saved.
2. Set a monitored developer support email in Play Console.
3. From `mobile/`, link a separate EAS project for this app and run `npx eas-cli@latest build --platform android --profile production`. Use the existing upload key if this package was already registered. Otherwise configure a new upload key in EAS and keep its backup private. Use the signed AAB for Google Play.
4. Check the generated AAB’s package and target SDK (API 36 or higher for a new app under the current requirement), and check the 16 KB page size status in Play Console. Do not upload the debug APK.
5. Add the listing assets and declarations in Play Console. Upload the signed AAB to Internal testing and confirm the Play-delivered build works. If Play Console requires closed testing for the developer account, complete that requirement before requesting production access.

References: [Store listing fields](https://support.google.com/googleplay/android-developer/answer/9859152), [preview assets](https://support.google.com/googleplay/android-developer/answer/9866151), [user data policy](https://support.google.com/googleplay/android-developer/answer/10144311), [target API](https://support.google.com/googleplay/android-developer/answer/11926878), [16 KB support](https://developer.android.com/guide/practices/page-sizes).
