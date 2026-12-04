# Gradient Vault Wallpapers on Google Play

## Main store listing

| Field | Value |
| --- | --- |
| Default language | English (United States), en-US |
| App or game | App |
| Category | Personalization |
| Pricing | Free |
| Package name | `io.github.gradientvault.wallpapers` |
| First release | Version `0.1.0`, version code `1` |
| Android support | Android 10 and later, target API 36 |
| Website | https://gradientvault.github.io/ |
| Privacy policy | https://gradientvault.github.io/wallpapers/privacy/ |
| Support email | Enter the monitored developer email you want to display publicly |

**App name**

Gradient Vault Wallpapers

**Short description**

Set solid colors and custom gradients as your Android wallpaper.

**Full description**

Give your home or lock screen a clean color background with Gradient Vault Wallpapers.

Choose from 64 solid colors, including muted neutrals, deep blues, and bright pinks. Enter a HEX code to use an exact color. The gradient collection includes 306 linear and radial designs, with shades from icy blue and violet to soft peach and warm amber.

Open any design to see a portrait preview. Change its colors and adjust the angle of a linear gradient. Apply the wallpaper to your home screen, lock screen, or both. You can also save a PNG to Pictures/Gradient Vault.

The catalog and editor work offline. The app has no ads and requires no account.

**Release notes**

Browse solid colors and gradients, customize their colors, and set them as your home or lock screen wallpaper. Save your design as a PNG.

**Closed testing release name**

`0.1.0 (1) | First closed test`

**Closed testing release notes**

```text
<en-US>
First closed testing release of Gradient Vault Wallpapers.

Choose from 64 solid colors and 306 gradients. Customize a design, set it as your home or lock screen wallpaper, or save a PNG.
</en-US>
```

## Graphics

- [App icon](store-art/play-icon.png), 512 × 512 PNG.
- [Feature graphic](store-art/play-feature-graphic.png), 1024 × 500 PNG.
- Phone screenshots to capture from the installed app:
  1. Colors grid with the Colors tab selected.
  2. Gradients grid with several color combinations visible.
  3. Wallpaper preview with editable HEX colors and angle.
  4. Home screen / Lock screen / Both screens selection on a different preview.

Use JPEG or 24-bit PNG and upload at least two actual screenshots. On the Samsung test phone, 720 × 1600 meets the basic size and ratio requirements. Keep notifications and personal information out of the screenshots. Four 1080 × 1920 screenshots are recommended for Google Play surfaces that use large-format screenshots.

## App content and Data safety

| Play Console section | Draft answer for this release |
| --- | --- |
| App access | All core functions available without an account or restricted access. |
| Ads | No ads. |
| Advertising ID | No. |
| Data safety | No data collected and no data shared. The app works offline, renders images locally, and saves exports only when requested. |
| Accounts | No account creation. |
| Photos, video, and storage permissions | No broad media or storage permissions. PNG export writes through Android MediaStore. |
| Wallpaper permission | Uses `android.permission.SET_WALLPAPER` for the user-selected destination. |
| Content rating | Complete the IARC questionnaire. No public user content, user interaction, violence, gambling, ads, or purchases. |
| Target audience | Select the intended age groups for the published app. This listing presents a general-purpose personalization utility. |
| Other declarations | No financial, health, government, or news features. |

## Signed release

1. Deploy the website and confirm the privacy policy URL loads publicly. The app links to it from the catalog.
2. Build the unsigned release bundle from `wallpaper/`:

   ```powershell
   .\gradlew.bat :app:bundleRelease
   ```

3. Sign the bundle using this app’s upload key. For a package already associated with an upload key in Play Console, use that key. If this is a new app and you want a dedicated upload key, choose a new path outside the repository and run:

   ```powershell
   keytool -genkeypair -v -storetype PKCS12 -keystore "C:\path\to\wallpaper-upload.p12" -alias wallpaper-upload -keyalg RSA -keysize 2048 -validity 10000
   ```

   Back up the keystore privately. To sign and verify the AAB, run the commands below. Java prompts for the password:

   ```powershell
   jarsigner -keystore "C:\path\to\wallpaper-upload.p12" -signedjar "app\build\outputs\bundle\release\wallpapers-signed.aab" "app\build\outputs\bundle\release\app-release.aab" wallpaper-upload
   jarsigner -verify "app\build\outputs\bundle\release\wallpapers-signed.aab"
   ```

   Substitute your actual key path and alias. Upload the signed AAB to Internal testing and test the Play-delivered build before production. Follow any closed testing requirements shown for your developer account.

References: [Store listing fields](https://support.google.com/googleplay/android-developer/answer/9859152), [graphics](https://support.google.com/googleplay/android-developer/answer/9866151), [privacy policy](https://support.google.com/googleplay/android-developer/answer/10144311), [app signing](https://developer.android.com/studio/publish/app-signing).
