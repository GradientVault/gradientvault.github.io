# Gradient Vault for Android

An Expo app with the same four tabs as Palette Vault. Generate creates editable linear and radial gradients from the Gradient Vault catalog. Photo extracts dominant colors on the device. Contrast checks two solid colors. Saved keeps gradients on the device.

## Standalone APK for screenshots

From `mobile/`, install dependencies and generate the Android project with
`npx expo prebuild --platform android` if the `android/` directory is absent.
For an ARM64 phone, build and install the APK once:

```powershell
cd android
.\gradlew.bat :app:assembleRelease -PreactNativeArchitectures=arm64-v8a
adb install -r .\app\build\outputs\apk\release\app-release.apk
```

Open Gradient Vault from the phone's app list. The APK has its JavaScript
embedded, so it launches without Expo Go, Metro, or a PC connection. This
local build uses the template's debug key for testing. Use the signed EAS
production AAB for Google Play.

## Live development

```sh
npm ci
npm run android
```

The app uses Android package ID `io.github.gradientvault`. The EAS preview profile builds an APK for testing and the production profile builds an AAB for Google Play. Link an EAS project for Gradient Vault before running an EAS build. Run EAS from this directory within the repository so the build can access the shared catalog.
