# Gradient Vault for Android

An Expo app with the same four tabs as Palette Vault. Generate creates editable linear and radial gradients from the Gradient Vault catalog. Photo extracts dominant colors on the device. Contrast checks two solid colors. Saved keeps gradients on the device.

```sh
npm ci
npm run android
```

The app uses Android package ID `io.github.gradientvault`. The EAS preview profile builds an APK for testing and the production profile builds an AAB for Google Play. Link an EAS project for Gradient Vault before running an EAS build. Run EAS from this directory within the repository so the build can access the shared catalog.
